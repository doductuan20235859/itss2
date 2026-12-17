import { test, expect } from "@playwright/test";
import { POST } from "../src/app/api/chat/route";

const originalFetch = globalThis.fetch;
const originalKey = process.env.GEMINI_API_KEY;
const originalModel = process.env.GEMINI_MODEL;
const originalRequireOrigin = process.env.CHAT_REQUIRE_ORIGIN;
const generated = {
  reply: "Nguồn điện là một khả năng cần kiểm tra trực tiếp.",
  risk: "notice",
  actions: [],
  followUps: [],
  sourceIds: ["symptom:kho-khoi-dong", "post:not-real"],
  questions: [],
};
let sequence = 0;
function request(text = "Xe khó khởi động", ip?: string) {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip ?? `test-${++sequence}`,
    },
    body: JSON.stringify({ messages: [{ role: "user", text }] }),
  });
}
test.beforeEach(() => {
  process.env.GEMINI_API_KEY = "test-key-not-a-real-secret";
  process.env.GEMINI_MODEL = "gemini-3.5-flash-lite";
});
test.afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = originalKey;
  if (originalModel === undefined) delete process.env.GEMINI_MODEL;
  else process.env.GEMINI_MODEL = originalModel;
  if (originalRequireOrigin === undefined) delete process.env.CHAT_REQUIRE_ORIGIN;
  else process.env.CHAT_REQUIRE_ORIGIN = originalRequireOrigin;
});
test("server grounds requests and discards fabricated citations", async () => {
  let sent: Record<string, unknown> | undefined;
  globalThis.fetch = async (_url, options) => {
    sent = JSON.parse(options!.body as string);
    return Response.json({
      candidates: [
        { content: { parts: [{ text: JSON.stringify(generated) }] } },
      ],
    });
  };
  const response = await POST(request());
  expect(response.status).toBe(200);
  const answer = await response.json();
  expect(answer.references).toHaveLength(1);
  expect(answer.references[0].href).toBe("/symptoms/kho-khoi-dong");
  expect(JSON.stringify(answer)).not.toContain("test-key-not-a-real-secret");
  expect(JSON.stringify(sent)).toContain("NGUỒN NỘI BỘ");
  expect(JSON.stringify(sent)).toContain("SỐ LIỆU MINH HỌA CHƯA XÁC MINH");
});
test("provider quota and auth errors remain actionable without exposing upstream data", async () => {
  for (const status of [400, 401, 403, 404, 429, 500]) {
    globalThis.fetch = async () =>
      Response.json(
        { error: { message: "test-key-not-a-real-secret" } },
        { status },
      );
    const response = await POST(request());
    expect(response.status).toBe(status === 429 ? 429 : 503);
    expect(await response.text()).not.toContain("test-key-not-a-real-secret");
  }
});
test("missing config and malformed AI output do not pretend to be AI answers", async () => {
  delete process.env.GEMINI_API_KEY;
  expect((await POST(request())).status).toBe(503);
  process.env.GEMINI_API_KEY = "test-key-not-a-real-secret";
  for (const text of [
    "not json",
    JSON.stringify({ ...generated, reply: "" }),
    JSON.stringify({
      ...generated,
      reply: "Bạn nên tháo động cơ để kiểm tra.",
    }),
  ]) {
    globalThis.fetch = async () =>
      Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
    expect((await POST(request())).status).toBeGreaterThanOrEqual(500);
  }
});
test("timeout is recoverable and dangerous follow-up cannot erase earlier risk", async () => {
  globalThis.fetch = async () => {
    throw new DOMException("timeout", "TimeoutError");
  };
  const timeout = await POST(request());
  expect(timeout.status).toBe(503);
  expect((await timeout.json()).error).toContain("hơi lâu");
  globalThis.fetch = async () => {
    throw new Error("Danger should not call LLM");
  };
  const danger = await POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "x-forwarded-for": "context-risk" },
      body: JSON.stringify({
        messages: [
          { role: "user", text: "Xe mất phanh" },
          { role: "assistant", text: "Dừng sử dụng xe." },
          { role: "user", text: "Nhưng mình chỉ đi thêm một chút?" },
        ],
      }),
    }),
  );
  expect(danger.status).toBe(200);
  expect((await danger.json()).risk).toBe("danger");
});
test("same-origin browser requests work behind Next's internal hostname", async () => {
  const response = await POST(new Request("http://localhost:3000/api/chat", {
    method: "POST",
    headers: { origin: "http://127.0.0.1:3000", host: "127.0.0.1:3000", "x-forwarded-for":"same-origin-browser" },
    body: JSON.stringify({messages:[{role:"user",text:"Xe mất phanh"}]}),
  }));
  expect(response.status).toBe(200);
  expect((await response.json()).risk).toBe("danger");
});
test("per-instance abuse guard returns retry-after at the request limit", async () => {
  for (let i = 0; i < 120; i++)
    expect(
      (await POST(request("Đặt thợ sửa xe", "limited-test-ip"))).status,
    ).toBe(200);
  const limited = await POST(request("Đặt thợ sửa xe", "limited-test-ip"));
  expect(limited.status).toBe(429);
  expect(Number(limited.headers.get("Retry-After"))).toBeGreaterThan(0);
});
test("x-forwarded-for spoofing is blocked and bucket overflow evicts LRU without 503 DoS", async () => {
  for (let i = 0; i < 120; i++) {
    const res = await POST(
      request("Đặt thợ sửa xe", `10.0.0.${i + 1}, 198.51.100.77`),
    );
    expect(res.status).toBe(200);
  }
  const spoofedBlocked = await POST(
    request("Đặt thợ sửa xe", "203.0.113.99, 198.51.100.77"),
  );
  expect(spoofedBlocked.status).toBe(429);

  for (let i = 0; i < 5010; i++) {
    const res = await POST(request("Đặt thợ sửa xe", `172.16.${i >> 8}.${i & 255}`));
    expect(res.status).toBe(200);
  }
  const legitimate = await POST(request("Đặt thợ sửa xe", "192.0.2.250"));
  expect(legitimate.status).toBe(200);
});
test("origin/referer/sec-fetch-site guards block cross-site and unauthenticated scripts when enforced", async () => {
  const crossFetch = await POST(
    new Request("http://localhost:3000/api/chat", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        "sec-fetch-site": "cross-site",
        "x-forwarded-for": "sec-fetch-test",
      },
      body: JSON.stringify({ messages: [{ role: "user", text: "Xe mất phanh" }] }),
    }),
  );
  expect(crossFetch.status).toBe(403);

  const badReferer = await POST(
    new Request("http://localhost:3000/api/chat", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        referer: "https://evil.example/attack",
        "x-forwarded-for": "bad-referer-test",
      },
      body: JSON.stringify({ messages: [{ role: "user", text: "Xe mất phanh" }] }),
    }),
  );
  expect(badReferer.status).toBe(403);

  process.env.CHAT_REQUIRE_ORIGIN = "1";
  const missingOrigin = await POST(request("Xe mất phanh", "missing-origin-test"));
  expect(missingOrigin.status).toBe(403);
});
test("coalesces concurrent identical starter questions and caches valid answers", async () => {
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls++;
    await new Promise((resolve) => setTimeout(resolve, 40));
    return Response.json({
      candidates: [
        { content: { parts: [{ text: JSON.stringify(generated) }] } },
      ],
    });
  };

  const makeBurstReq = () =>
    POST(
      new Request("http://localhost/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "classroom-nat-ip",
          "x-enable-chat-cache": "1",
        },
        body: JSON.stringify({
          vehicle: "Xe số",
          messages: [
            { role: "user", text: "Xe đề không nổ, mình nên quan sát gì?" },
          ],
        }),
      }),
    );

  const burst = await Promise.all(
    Array.from({ length: 35 }, () => makeBurstReq()),
  );
  for (const res of burst) {
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.references).toHaveLength(1);
  }
  expect(fetchCalls).toBe(1);

  const cachedFollowUp = await makeBurstReq();
  expect(cachedFollowUp.status).toBe(200);
  expect((await cachedFollowUp.json()).reply).toBe(generated.reply);
  expect(fetchCalls).toBe(1);
});
test("falls back to secondary Gemini model when primary model returns 503 overloaded", async () => {
  const seenUrls: string[] = [];
  globalThis.fetch = async (url) => {
    const target = String(url);
    seenUrls.push(target);
    if (seenUrls.length <= 2) {
      return Response.json(
        { error: { message: "overloaded" } },
        { status: 503 },
      );
    }
    return Response.json({
      candidates: [
        { content: { parts: [{ text: JSON.stringify(generated) }] } },
      ],
    });
  };

  const res = await POST(request("Xe khó khởi động", "fallback-503-ip"));
  expect(res.status).toBe(200);
  const body = await res.json();
  expect(body.reply).toBe(generated.reply);
  expect(seenUrls).toHaveLength(3);
  expect(seenUrls[0]).toContain("gemini-3.5-flash-lite");
  expect(seenUrls[1]).toContain("gemini-3.5-flash-lite");
  expect(seenUrls[2]).toContain("gemini-2.5-flash-lite");
});

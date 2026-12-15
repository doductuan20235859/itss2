import { test, expect } from "@playwright/test";
import { POST } from "../src/app/api/chat/route";

const originalFetch = globalThis.fetch;
const originalKey = process.env.GEMINI_API_KEY;
const originalModel = process.env.GEMINI_MODEL;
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
  for (let i = 0; i < 15; i++)
    expect(
      (await POST(request("Đặt thợ sửa xe", "limited-test-ip"))).status,
    ).toBe(200);
  const limited = await POST(request("Đặt thợ sửa xe", "limited-test-ip"));
  expect(limited.status).toBe(429);
  expect(Number(limited.headers.get("Retry-After"))).toBeGreaterThan(0);
});

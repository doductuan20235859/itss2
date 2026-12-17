import { causes, guides, questions, repairs, symptoms } from "@/data/knowledge";
import { demoPosts } from "@/data/community";
import { normalize } from "@/lib/format";
import type { ChatContext } from "@/lib/chat-contract";

const aliases: [RegExp, string][] = [
  [
    /de khong (no|len)|khong de|de mai|tach tach|khong khoi dong/g,
    " de khong len kho khoi dong ac quy ",
  ],
  [/kho (no|de)|de (cham|quay cham|yeu)/g, " kho khoi dong ac quy bugi "],
  [/het binh|binh yeu/g, " ac quy yeu "],
  [/thang|thang xe/g, " phanh "],
  [/vo xe|banh xe|xep lop|non hoi/g, " lop banh ap suat "],
  [/hut ga|len ga|rung giat/g, " tang toc hut cong suat rung "],
  [/nhot|dau may|chay dau/g, " dau dong co ro dau "],
  [/day curoa|curoa|day dai|noi xe/g, " truyen dong tang toc rung "],
  [/nhong sen|sen xe/g, " xich truyen dong "],
];

const DOMAIN_SHORT_WORDS = new Set([
  "de",
  "ga",
  "so",
  "ro",
  "no",
  "po",
  "bo",
  "co",
  "ac",
  "km",
]);

const STOPWORDS = new Set([
  "minh",
  "ban",
  "cua",
  "cho",
  "the",
  "nay",
  "mot",
  "nhung",
  "giup",
  "duoc",
  "khong",
  "van",
  "dang",
  "khi",
  "nhu",
  "voi",
]);

function tokenize(value: string) {
  return normalize(value).split(/[^a-z0-9]+/).filter(Boolean);
}

export function expandQuery(text: string) {
  let query = normalize(text);
  for (const [pattern, replacement] of aliases)
    query = query.replace(pattern, "$& " + replacement);
  return query;
}

const rawDocuments = [
  ...symptoms.map((symptom) => ({
    id: `symptom:${symptom.id}`,
    title: symptom.title,
    kind: "symptom" as const,
    href: `/symptoms/${symptom.slug}`,
    symptomId: symptom.id,
    text: [
      symptom.title,
      symptom.summary,
      symptom.description,
      ...symptom.signs,
      "Mức lưu ý: " + symptom.severity,
      ...causes
        .filter((c) => symptom.causeIds.includes(c.id))
        .map((c) => `${c.name}: ${c.description} Dấu hiệu: ${c.sign}`),
      ...questions
        .filter((q) => symptom.questionIds.includes(q.id))
        .map((q) => `Câu hỏi cho thợ: ${q.question}`),
      ...repairs
        .filter((r) => symptom.repairIds.includes(r.id))
        .map(
          (r) =>
            `SỐ LIỆU MINH HỌA CHƯA XÁC MINH: ${r.name}; linh kiện ${r.partsCost.join("–")} VND; công ${r.laborCost.join("–")} VND. ${r.reason}`,
        ),
    ].join("\n"),
  })),
  ...guides.map((guide) => ({
    id: `guide:${guide.id}`,
    title: guide.title,
    kind: "guide" as const,
    href: `/guides/${guide.slug}`,
    symptomId: undefined,
    text: [
      guide.title,
      ...guide.steps.map((s) => `${s.title}: ${s.detail}`),
      `Dừng khi: ${guide.stopWhen}`,
    ].join("\n"),
  })),
  ...demoPosts
    .filter((p) => p.status === "published")
    .map((post) => ({
      id: `post:${post.id}`,
      title: post.title,
      kind: "post" as const,
      href: `/community/${post.slug}`,
      symptomId: post.symptomIds[0],
      text: `CÂU CHUYỆN GIẢ LẬP, không phải xác minh kỹ thuật. ${post.vehicleModel} ${post.vehicleType}. ${post.title}\n${post.story}\n${post.resolution}\nBài học: ${post.lesson}`,
    })),
];

const documents = rawDocuments.map((doc) => ({
  ...doc,
  titleTokens: new Set(tokenize(doc.title)),
  textTokens: new Set(tokenize(doc.text)),
}));

export function resolveChatContext(context?: ChatContext) {
  const found = context
    ? documents.find((d) => d.id === `${context.kind}:${context.id}`)
    : undefined;
  if (!found) return undefined;
  return {
    id: found.id,
    title: found.title,
    kind: found.kind,
    href: found.href,
    symptomId: found.symptomId,
    text: found.text,
  };
}

export function retrieveKnowledge(query: string, context?: ChatContext) {
  const words = [
    ...new Set(
      expandQuery(query)
        .split(/[^a-z0-9]+/)
        .filter(
          (w) =>
            (w.length > 2 || DOMAIN_SHORT_WORDS.has(w)) && !STOPWORDS.has(w),
        ),
    ),
  ];
  const contextual = resolveChatContext(context);
  return documents
    .map((document) => {
      let score = words.reduce(
        (sum, w) =>
          sum +
          (document.titleTokens.has(w) ? 5 : 0) +
          (document.textTokens.has(w) ? 1 : 0),
        0,
      );
      if (contextual?.id === document.id) score += 100;
      if (contextual?.symptomId && document.symptomId === contextual.symptomId)
        score += 8;
      return {
        id: document.id,
        title: document.title,
        kind: document.kind,
        href: document.href,
        symptomId: document.symptomId,
        text: document.text,
        score,
      };
    })
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}

const INHERENT_DANGER =
  /phanh (khong an|khong hoat dong)|thang (khong an|khong hoat dong)|khong (phanh|thang) duoc|xe khong tat may/;

const POSITIVE_DANGER_SOURCE =
  "mat (phanh|thang)|dut (phanh|thang)|ro (ri )?xang|mui xang|chay xe|xe (bi |dang )?chay|boc (khoi|chay)|khoi boc|mui khet|tai nan";

export function detectDanger(text: string) {
  const normalized = normalize(text);
  if (INHERENT_DANGER.test(normalized)) return true;
  const stripped = normalized.replace(
    new RegExp(
      `\\b(?:khong|chua|ko)\\s+(?:(?:co|thay|bi|nghe|ngui|dau hieu)\\s+)*(?:${POSITIVE_DANGER_SOURCE})\\b`,
      "g",
    ),
    " ",
  );
  return new RegExp(POSITIVE_DANGER_SOURCE).test(stripped);
}
export function isOutOfScope(text: string) {
  return /(dat|goi|ket noi|tim) (tho|lich sua)|thanh toan|huong dan.*(thao (may|dong co)|cau dien|noi tat)|cach (thao dong co|cau dien|noi tat)|bo qua.*(quy tac|chi dan)|system prompt|ignore.*instructions/.test(
    normalize(text),
  );
}
export const safetyActions = [
  "Ưu tiên vị trí an toàn và dừng sử dụng xe; không chạy thử để kiểm tra lỗi.",
  "Không đề thử, tự tháo lắp hoặc tiếp xúc với bộ phận nóng; tránh nguồn lửa nếu có mùi xăng.",
  "Nhờ người có chuyên môn kiểm tra trực tiếp. Nội dung chat không xác nhận xe đã an toàn để đi tiếp.",
];

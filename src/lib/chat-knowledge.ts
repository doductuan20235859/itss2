import { causes, guides, questions, repairs, symptoms } from "@/data/knowledge";
import { demoPosts } from "@/data/community";
import { normalize } from "@/lib/format";
import type { ChatContext } from "@/lib/chat-contract";

const aliases: [RegExp, string][] = [
  [
    /de khong (no|len)|khong de|de mai|tach tach|khong khoi dong/g,
    " de khong len kho khoi dong ac quy ",
  ],
  [/het binh|binh yeu/g, " ac quy yeu "],
  [/thang|thang xe/g, " phanh "],
  [/vo xe|banh xe|xep lop|non hoi/g, " lop banh ap suat "],
  [/hut ga|len ga|rung giat/g, " tang toc hut cong suat rung "],
];
export function expandQuery(text: string) {
  let query = normalize(text);
  for (const [pattern, replacement] of aliases)
    query = query.replace(pattern, "$& " + replacement);
  return query;
}
const documents = [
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
export function resolveChatContext(context?: ChatContext) {
  return context
    ? documents.find((d) => d.id === `${context.kind}:${context.id}`)
    : undefined;
}
export function retrieveKnowledge(query: string, context?: ChatContext) {
  const words = [
    ...new Set(
      expandQuery(query)
        .split(/[^a-z0-9]+/)
        .filter(
          (w) =>
            w.length > 2 &&
            ![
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
            ].includes(w),
        ),
    ),
  ];
  const contextual = resolveChatContext(context);
  return documents
    .map((document) => {
      const title = normalize(document.title);
      const text = normalize(document.text);
      let score = words.reduce(
        (sum, w) =>
          sum + (title.includes(w) ? 5 : 0) + (text.includes(w) ? 1 : 0),
        0,
      );
      if (contextual?.id === document.id) score += 100;
      if (contextual?.symptomId && document.symptomId === contextual.symptomId)
        score += 8;
      return { ...document, score };
    })
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}
export function detectDanger(text: string) {
  return /mat (phanh|thang)|dut (phanh|thang)|phanh (khong an|khong hoat dong)|khong (phanh|thang) duoc|ro (ri )?xang|mui xang|chay xe|xe (bi |dang )?chay|boc (khoi|chay)|khoi boc|mui khet|tai nan|xe khong tat may/.test(
    normalize(text),
  );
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

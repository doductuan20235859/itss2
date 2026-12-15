import { z } from "zod";

export const chatContextSchema = z.object({
  kind: z.enum(["symptom", "post"]),
  id: z.string().min(1).max(100),
});
export const chatRequestSchema = z
  .object({
    messages: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          text: z.string().trim().min(1).max(6000),
        }),
      )
      .min(1)
      .max(24),
    vehicle: z
      .enum(["Chưa rõ", "Xe số", "Xe tay ga", "Xe côn tay"])
      .default("Chưa rõ"),
    context: chatContextSchema.optional(),
  })
  .superRefine((value, ctx) => {
    if (value.messages.at(-1)?.role !== "user") {
      ctx.addIssue({ code: "custom", message: "Hãy gửi một câu hỏi mới." });
    }
    value.messages.forEach((message, index) => {
      if (message.role === "user" && message.text.length > 500) {
        ctx.addIssue({
          code: "custom",
          path: ["messages", index, "text"],
          message: "Câu hỏi tối đa 500 ký tự.",
        });
      }
    });
  });
export const generatedAnswerSchema = z.object({
  reply: z.string().trim().min(1).max(5000),
  risk: z.enum(["notice", "caution", "danger"]),
  actions: z.array(z.string().max(350)).max(3),
  followUps: z.array(z.string().max(180)).max(2),
  sourceIds: z.array(z.string().max(100)).max(4),
  questions: z.array(z.string().max(350)).max(5),
});
export const chatReferenceSchema = z.object({
  id: z.string(),
  title: z.string(),
  kind: z.enum(["symptom", "guide", "post"]),
  href: z.string().regex(/^\/(symptoms|guides|community)\/[a-zA-Z0-9-]+$/),
});
export const chatAnswerSchema = generatedAnswerSchema
  .omit({ sourceIds: true })
  .extend({
    references: z.array(chatReferenceSchema).max(3),
    symptomId: z.string().optional(),
  });
export type ChatContext = z.infer<typeof chatContextSchema>;
export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type ChatAnswer = z.infer<typeof chatAnswerSchema>;
export const chatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  text: z.string().max(6000),
  answer: chatAnswerSchema.optional(),
});
export type ChatMessage = z.infer<typeof chatMessageSchema>;
export const chatSessionsSchema = z
  .array(
    z.object({
      id: z.string(),
      title: z.string().max(100),
      vehicle: z.enum(["Chưa rõ", "Xe số", "Xe tay ga", "Xe côn tay"]),
      context: chatContextSchema.optional(),
      messages: z.array(chatMessageSchema).max(80),
      updatedAt: z.string(),
    }),
  )
  .max(20);
export type ChatSession = z.infer<typeof chatSessionsSchema>[number];
export const CHAT_STORAGE_PREFIX = "xeoi.chat.v1";

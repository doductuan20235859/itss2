import { z } from "zod";

export const postSchema = z.object({
  title: z
    .string()
    .trim()
    .min(10, "Tiêu đề cần ít nhất 10 ký tự.")
    .max(160, "Tối đa 160 ký tự."),
  story: z.string().trim().min(40, "Hãy kể tình huống với ít nhất 40 ký tự."),
  resolution: z
    .string()
    .trim()
    .min(20, "Mô tả cách xử lý với ít nhất 20 ký tự."),
  parts: z
    .string()
    .trim()
    .min(2, "Ghi linh kiện liên quan hoặc “Chưa xác định”."),
  lesson: z.string().trim().min(20, "Chia sẻ bài học với ít nhất 20 ký tự."),
  symptomIds: z.array(z.string()).min(1, "Chọn ít nhất một triệu chứng."),
  vehicleType: z.enum(["Xe số", "Xe tay ga", "Xe côn tay"]),
  vehicleModel: z.string().max(80),
  cost: z
    .string()
    .refine(
      (value) =>
        value === "" || (/^\d+$/.test(value) && Number(value) <= 100000000),
      "Nhập số tiền từ 0 đến 100.000.000 VND hoặc để trống.",
    ),
});
export type PostFormValues = z.infer<typeof postSchema>;
export const incidentSchema = z.object({
  title: z.string().trim().min(5, "Tiêu đề cần ít nhất 5 ký tự."),
  description: z
    .string()
    .trim()
    .min(15, "Mô tả thêm tình trạng, ít nhất 15 ký tự."),
  circumstance: z.string().trim().min(5, "Ghi hoàn cảnh xuất hiện."),
  occurredAt: z.string().min(1, "Chọn thời điểm xuất hiện."),
  symptomIds: z.array(z.string()).min(1, "Chọn ít nhất một triệu chứng."),
  note: z.string(),
});
export type IncidentFormValues = z.infer<typeof incidentSchema>;
export const loginSchema = z.object({
  email: z.email("Email chưa đúng định dạng."),
  password: z.string().min(6, "Mật khẩu cần ít nhất 6 ký tự."),
});
export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Tên cần ít nhất 2 ký tự.")
    .max(60, "Tối đa 60 ký tự."),
  school: z.string().max(120, "Tối đa 120 ký tự."),
  vehicle: z.string().max(80, "Tối đa 80 ký tự."),
  bio: z.string().max(400, "Giới thiệu tối đa 400 ký tự."),
});
export const registerSchema = loginSchema
  .extend({
    name: z.string().trim().min(2, "Nhập tên ít nhất 2 ký tự."),
    school: z.string(),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu nhập lại chưa khớp.",
    path: ["confirmPassword"],
  });

const user = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  school: z.string(),
  bio: z.string(),
  vehicle: z.string(),
  role: z.enum(["student", "moderator"]),
  color: z.string(),
  demo: z.boolean(),
  passwordHash: z.string().optional(),
});
const category = z.enum([
  "engine",
  "electric",
  "brakes",
  "drive",
  "tires",
  "fuel",
]);
const post = z.object({
  id: z.string(),
  slug: z.string(),
  authorId: z.string(),
  title: z.string(),
  story: z.string(),
  resolution: z.string(),
  parts: z.string(),
  lesson: z.string(),
  symptomIds: z.array(z.string()),
  categoryId: category,
  vehicleType: z.enum(["Xe số", "Xe tay ga", "Xe côn tay"]),
  vehicleModel: z.string(),
  cost: z.number().nullable(),
  status: z.enum(["published", "pending", "rejected", "hidden"]),
  createdAt: z.string(),
  helpful: z.number(),
  image: z.string().optional(),
  demo: z.boolean(),
  moderationNote: z.string().optional(),
});
const comment = z.object({
  id: z.string(),
  postId: z.string(),
  authorId: z.string(),
  content: z.string(),
  parentId: z.string().optional(),
  createdAt: z.string(),
  demo: z.boolean(),
});
const incident = z.object({
  id: z.string(),
  userId: z.string(),
  title: z.string(),
  description: z.string(),
  circumstance: z.string(),
  occurredAt: z.string(),
  symptomIds: z.array(z.string()),
  status: z.enum(["open", "resolved"]),
  note: z.string(),
  image: z.string().optional(),
  createdAt: z.string(),
});
export const storedStateSchema = z.object({
  version: z.literal([1, 2]),
  userId: z.string().nullable(),
  users: z.array(user),
  posts: z.array(post),
  comments: z.array(comment),
  incidents: z.array(incident),
  saved: z.array(
    z.object({
      userId: z.string(),
      type: z.enum(["symptom", "guide", "post"]),
      contentId: z.string(),
    }),
  ),
  helpful: z.array(z.string()),
  reports: z.array(
    z.object({
      id: z.string(),
      userId: z.string(),
      contentId: z.string(),
      type: z.enum(["post", "comment"]),
      reason: z.string(),
      createdAt: z.string(),
      resolved: z.boolean().optional(),
    }),
  ),
});

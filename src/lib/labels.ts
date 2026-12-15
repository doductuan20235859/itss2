import type { PostStatus } from "@/types/domain";
export const postStatusLabels: Record<PostStatus, string> = {
  published: "Đã đăng",
  pending: "Chờ duyệt",
  rejected: "Cần chỉnh sửa",
  hidden: "Đã ẩn",
};

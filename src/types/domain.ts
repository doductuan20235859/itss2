export type CategoryId =
  "engine" | "electric" | "brakes" | "drive" | "tires" | "fuel";
export type Severity = "notice" | "caution" | "danger";
export type VehicleType = "Xe số" | "Xe tay ga" | "Xe côn tay";
export type PostStatus = "published" | "pending" | "rejected" | "hidden";
export type SavedType = "symptom" | "guide" | "post";

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  color: string;
}
export interface PossibleCause {
  id: string;
  name: string;
  description: string;
  sign: string;
}
export interface InspectionGuide {
  id: string;
  slug: string;
  title: string;
  categoryId: CategoryId;
  minutes: number;
  steps: { title: string; detail: string }[];
  stopWhen: string;
}
export interface MechanicQuestion {
  id: string;
  categoryId: CategoryId;
  question: string;
  why: string;
}
export interface RepairOption {
  id: string;
  categoryId: CategoryId;
  name: string;
  type: "Bảo dưỡng" | "Sửa chữa" | "Thay thế";
  reason: string;
  part: string;
  partsCost: [number, number];
  laborCost: [number, number];
  advantage: string;
  limitation: string;
  updatedAt: string;
  verification: "demo";
}
export interface Symptom {
  id: string;
  slug: string;
  title: string;
  categoryId: CategoryId;
  summary: string;
  description: string;
  signs: string[];
  severity: Severity;
  causeIds: string[];
  guideIds: string[];
  repairIds: string[];
  questionIds: string[];
  updatedAt: string;
}
export interface DemoUser {
  id: string;
  name: string;
  email: string;
  school: string;
  bio: string;
  vehicle: string;
  role: "student" | "moderator";
  color: string;
  demo: boolean;
  passwordHash?: string;
}
export interface CommunityPost {
  id: string;
  slug: string;
  authorId: string;
  title: string;
  story: string;
  resolution: string;
  parts: string;
  lesson: string;
  symptomIds: string[];
  categoryId: CategoryId;
  vehicleType: VehicleType;
  vehicleModel: string;
  cost: number | null;
  status: PostStatus;
  createdAt: string;
  helpful: number;
  image?: string;
  demo: boolean;
  moderationNote?: string;
}
export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  parentId?: string;
  createdAt: string;
  demo: boolean;
}
export interface Incident {
  id: string;
  userId: string;
  title: string;
  description: string;
  circumstance: string;
  occurredAt: string;
  symptomIds: string[];
  status: "open" | "resolved";
  note: string;
  image?: string;
  createdAt: string;
}
export interface SavedContent {
  userId: string;
  type: SavedType;
  contentId: string;
}
export interface ContentReport {
  id: string;
  userId: string;
  contentId: string;
  type: "post" | "comment";
  reason: string;
  createdAt: string;
  resolved?: boolean;
}
export interface DemoState {
  version: 2;
  userId: string | null;
  users: DemoUser[];
  posts: CommunityPost[];
  comments: Comment[];
  incidents: Incident[];
  saved: SavedContent[];
  helpful: string[];
  reports: ContentReport[];
}

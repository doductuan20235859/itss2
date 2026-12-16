"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Bookmark,
  ChevronRight,
  CircleAlert,
  Cog,
  Disc3,
  Fuel,
  SearchX,
  ShieldCheck,
  Wrench,
  Zap,
  CircleDot,
  type LucideIcon,
} from "lucide-react";
import { categories, getCategory, severityLabels, symptoms } from "@/data/knowledge";
import { initials } from "@/lib/format";
import { useDemo } from "@/features/demo/demo-provider";
import type { CategoryId, DemoUser, SavedType, Severity } from "@/types/domain";
import { Suspense, type ReactNode } from "react";

export const categoryIcons: Record<CategoryId, LucideIcon> = {
  engine: Wrench,
  electric: Zap,
  brakes: Disc3,
  drive: Cog,
  tires: CircleDot,
  fuel: Fuel,
};
export function CategoryIcon({
  id,
  size = 22,
}: {
  id: CategoryId;
  size?: number;
}) {
  const Icon = categoryIcons[id];
  return (
    <span className={`category-icon ${getCategory(id).color}`}>
      <Icon size={size} strokeWidth={1.7} />
    </span>
  );
}
export function Avatar({
  user,
  small = false,
}: {
  user?: DemoUser;
  small?: boolean;
}) {
  return (
    <span
      className={`avatar ${user?.color ?? "peach"} ${small ? "small" : ""}`}
      aria-label={user?.name}
    >
      {initials(user?.name ?? "Bạn mới")}
    </span>
  );
}
export function SeverityBadge({ level }: { level: Severity }) {
  return (
    <span className={`status-badge severity-${level}`}>
      <span />
      {severityLabels[level]}
    </span>
  );
}
export function DemoBadge() {
  return <span className="demo-badge">Dữ liệu demo</span>;
}
export function Breadcrumb({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  return (
    <nav className="breadcrumb" aria-label="Đường dẫn">
      <Link href="/">Trang chủ</Link>
      {items.map((item, i) => (
        <span key={i}>
          <ChevronRight size={13} />
          {item.href ? (
            <Link href={item.href}>{item.label}</Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="heading-action">{action}</div>}
    </div>
  );
}
export function SaveButton({
  type,
  id,
  compact = false,
}: {
  type: SavedType;
  id: string;
  compact?: boolean;
}) {
  const { isSaved, toggleSaved } = useDemo();
  const saved = isSaved(type, id);
  return (
    <button
      type="button"
      onClick={() => toggleSaved(type, id)}
      className={`${compact ? "icon-button save-icon" : "button button-secondary"} ${saved ? "saved" : ""}`}
      aria-label={saved ? "Bỏ lưu nội dung" : "Lưu nội dung"}
      aria-pressed={saved}
    >
      <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
      {!compact && (saved ? "Đã lưu" : "Lưu nội dung")}
    </button>
  );
}
export function EmptyState({
  title = "Chưa tìm thấy nội dung",
  description = "Thử một từ khóa khác hoặc điều chỉnh bộ lọc.",
  action,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <SearchX size={30} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
export function SafetyNotice({
  danger = false,
  children,
}: {
  danger?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={`notice ${danger ? "danger" : ""}`}>
      {danger ? <CircleAlert size={21} /> : <ShieldCheck size={21} />}
      <div>
        <strong>
          {danger
            ? "Ưu tiên an toàn của bạn"
            : "Hiểu đúng trước khi quyết định"}
        </strong>
        <p>
          {children ??
            "Nội dung là thông tin tham khảo, không xác định lỗi xe của bạn. Đọc hướng dẫn đúng dòng xe và nhờ người có chuyên môn kiểm tra khi cần."}
        </p>
      </div>
    </div>
  );
}
function LoginRedirectLink({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams();
  const qs = searchParams.toString();
  const target = qs ? `${pathname}?${qs}` : pathname;
  return (
    <Link
      href={`/login?next=${encodeURIComponent(target)}`}
      className="button"
    >
      Đăng nhập demo <ChevronRight size={16} />
    </Link>
  );
}
export function RequireUser({ children }: { children: ReactNode }) {
  const { user, ready } = useDemo();
  const pathname = usePathname();
  if (!ready)
    return <div className="skeleton-card" aria-label="Đang tải tài khoản" />;
  if (!user)
    return (
      <EmptyState
        title="Góc riêng cho chiếc xe của bạn"
        description="Đăng nhập demo để ghi nhận sự cố, lưu nội dung và quản lý những chia sẻ của mình."
        action={
          <Suspense
            fallback={
              <Link
                href={`/login?next=${encodeURIComponent(pathname)}`}
                className="button"
              >
                Đăng nhập demo <ChevronRight size={16} />
              </Link>
            }
          >
            <LoginRedirectLink pathname={pathname} />
          </Suspense>
        }
      />
    );
  return children;
}
export function FieldError({ message }: { message?: string }) {
  return message ? (
    <p className="field-error" role="alert">
      {message}
    </p>
  ) : null;
}
export function SymptomCheckboxGroups({
  renderInput,
}: {
  renderInput: (symptomId: string) => ReactNode;
}) {
  return (
    <div className="symptom-groups">
      {categories.map((category) => (
        <div className="symptom-group" key={category.id}>
          <div className="symptom-group-title">{category.name}</div>
          {symptoms
            .filter((symptom) => symptom.categoryId === category.id)
            .map((symptom) => (
              <label className="checkbox-option" key={symptom.id}>
                {renderInput(symptom.id)}
                {symptom.title}
              </label>
            ))}
        </div>
      ))}
    </div>
  );
}
export function SectionTitle({
  title,
  description,
  href,
  linkText = "Xem tất cả",
}: {
  title: string;
  description?: string;
  href?: string;
  linkText?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {href && (
        <Link className="text-link" href={href}>
          {linkText}
          <ChevronRight size={15} />
        </Link>
      )}
    </div>
  );
}

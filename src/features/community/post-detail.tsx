"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  PencilLine,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import {
  Avatar,
  Breadcrumb,
  CategoryIcon,
  DemoBadge,
  EmptyState,
  SafetyNotice,
  SaveButton,
} from "@/components/shared/common";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { getCategory, getSymptom } from "@/data/knowledge";
import { useDemo } from "@/features/demo/demo-provider";
import { currency, displayDate } from "@/lib/format";
import { postStatusLabels } from "@/lib/labels";
import { Comments } from "@/features/community/comments";
import { ReportButton } from "@/features/community/report-dialog";
import { AskAssistant } from "@/features/chat/ask-assistant";

export function PostDetail({ slug }: { slug: string }) {
  const { state, setState, user, ready, requireUser, notify } = useDemo();
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const post = state.posts.find((item) => item.slug === slug);
  if (!ready)
    return <div className="skeleton-card" aria-label="Đang tải bài viết" />;
  if (
    !post ||
    (post.status !== "published" &&
      post.authorId !== user?.id &&
      user?.role !== "moderator")
  )
    return (
      <EmptyState
        title="Bài viết chưa khả dụng"
        description="Bài viết có thể đang chờ duyệt, đã ẩn hoặc không còn tồn tại."
        action={
          <Link href="/community" className="button">
            Về cộng đồng
          </Link>
        }
      />
    );
  const author = state.users.find((member) => member.id === post.authorId);
  const voted = !!user && state.helpful.includes(`${user.id}:${post.id}`);
  function vote() {
    if (!requireUser()) return;
    setState((current) => ({
      ...current,
      helpful: voted
        ? current.helpful.filter((key) => key !== `${user!.id}:${post!.id}`)
        : [...current.helpful, `${user!.id}:${post!.id}`],
    }));
  }
  function deletePost() {
    if (post!.authorId !== user?.id) return;
    setState((current) => ({
      ...current,
      posts: current.posts.filter((item) => item.id !== post!.id),
      comments: current.comments.filter(
        (comment) => comment.postId !== post!.id,
      ),
      saved: current.saved.filter(
        (saved) => !(saved.type === "post" && saved.contentId === post!.id),
      ),
      helpful: current.helpful.filter((key) => !key.endsWith(`:${post!.id}`)),
      reports: current.reports.filter(
        (report) => !(report.type === "post" && report.contentId === post!.id),
      ),
    }));
    notify("Đã xóa bài chia sẻ trên trình duyệt này.");
    router.push("/profile");
  }
  return (
    <>
      <Breadcrumb
        items={[
          { label: "Cộng đồng", href: "/community" },
          { label: "Câu chuyện chia sẻ" },
        ]}
      />
      <div className="row" style={{ gap: 9, flexWrap: "wrap" }}>
        <Link
          href={`/community?category=${post.categoryId}`}
          className="pill orange"
        >
          {getCategory(post.categoryId).name}
        </Link>
        <span className="pill">Trải nghiệm cá nhân</span>
        {post.demo && <DemoBadge />}
        {post.status !== "published" && (
          <span className={`status-label ${post.status}`}>
            {postStatusLabels[post.status]}
          </span>
        )}
      </div>
      <h1 className="post-detail-title">{post.title}</h1>
      <AskAssistant context={{kind:"post",id:post.id}} />
      <div className="post-author-meta">
        <Avatar user={author} />
        <div>
          <strong>{author?.name ?? "Thành viên"}</strong>
          <p>
            {author?.school || "Thành viên cộng đồng"} ·{" "}
            {displayDate(post.createdAt)}
          </p>
        </div>
        <span className="pill" style={{ marginLeft: "auto" }}>
          {post.vehicleModel || post.vehicleType}
        </span>
      </div>
      <div className="content-layout">
        <div className="stack">
          {post.status !== "published" && (
            <div className="notice">
              <div>
                <strong>{postStatusLabels[post.status]}</strong>
                <p>
                  {post.moderationNote ??
                    "Bài chưa xuất hiện trong cộng đồng công khai. Bạn có thể xem trước hoặc chỉnh sửa; tài khoản kiểm duyệt demo có thể duyệt bài."}
                </p>
              </div>
            </div>
          )}
          {post.image && (
            <Image
              className="post-detail-cover"
              src={post.image}
              alt="Hình minh họa kèm theo câu chuyện"
              width={900}
              height={310}
              unoptimized
            />
          )}
          <article className="card article-card">
            <section className="article-section">
              <h2>Chuyện đã xảy ra như thế nào?</h2>
              <p>{post.story}</p>
            </section>
            <section className="article-section">
              <h2>Mình đã xử lý ra sao?</h2>
              <p>{post.resolution}</p>
            </section>
            <section className="article-section">
              <h2>Linh kiện và chi phí được chia sẻ</h2>
              <p>{post.parts}</p>
              <div
                className="row between"
                style={{
                  marginTop: 16,
                  padding: "14px 16px",
                  background: "#f7f8ef",
                  borderRadius: 8,
                }}
              >
                <span className="text-small muted">
                  {post.cost === null
                    ? "Người viết chưa cung cấp chi phí"
                    : post.demo
                      ? "Số tiền minh họa trong câu chuyện demo"
                      : "Số tiền người viết tự chia sẻ"}
                </span>
                {post.cost !== null && (
                  <strong
                    style={{
                      fontSize: 17,
                      color: "#90a675",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {currency(post.cost)}
                  </strong>
                )}
              </div>
            </section>
            <div className="lesson-box">
              <h3>Bài học mình mang theo</h3>
              <p>{post.lesson}</p>
            </div>
            <div className="post-actions">
              <button
                className={`button button-secondary ${voted ? "helpful-on" : ""}`}
                onClick={vote}
                aria-pressed={voted}
              >
                <ThumbsUp size={15} />
                Hữu ích (
                {post.helpful +
                  state.helpful.filter((key) => key.endsWith(`:${post.id}`))
                    .length}
                )
              </button>
              <SaveButton type="post" id={post.id} />
              <ReportButton type="post" contentId={post.id} />
            </div>
            {user?.id === post.authorId && (
              <div className="row" style={{ marginTop: 16, gap: 18 }}>
                <Link
                  className="text-link"
                  href={`/community/${post.slug}/edit`}
                >
                  <PencilLine size={13} />
                  Chỉnh sửa bài viết
                </Link>
                <button
                  className="report-button"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 size={12} />
                  Xóa bài viết
                </button>
              </div>
            )}
          </article>
          <SafetyNotice>
            {post.demo
              ? "Đây là câu chuyện giả lập để trải nghiệm giao diện. Những nhận định, cách xử lý và số tiền trong bài không phải xác minh kỹ thuật hay báo giá."
              : "Đây là trải nghiệm cá nhân do người viết chia sẻ. Tình trạng xe, nguyên nhân và chi phí có thể khác nhau; không dùng bài viết để kết luận lỗi xe của bạn."}
          </SafetyNotice>
          <Comments post={post} />
        </div>
        <aside className="detail-side">
          <div className="card side-card">
            <h3>Hiểu thêm từ thư viện</h3>
            <p style={{ marginBottom: 16 }}>
              Những dấu hiệu được nhắc đến trong câu chuyện này.
            </p>
            <div className="side-list">
              {post.symptomIds.map((id) => {
                const symptom = getSymptom(id);
                return symptom ? (
                  <Link href={`/symptoms/${symptom.slug}`} key={id}>
                    <CategoryIcon id={symptom.categoryId} size={16} />
                    <span>{symptom.title}</span>
                    <ChevronRight size={14} />
                  </Link>
                ) : null;
              })}
            </div>
          </div>
          <div className="home-tip">
            <h3>
              Bạn từng gặp tình huống
              <br />
              tương tự?
            </h3>
            <p>
              Câu chuyện của bạn có thể giúp một người bạn khác chuẩn bị tốt
              hơn.
            </p>
            <Link href="/community/new">
              Kể chuyện của bạn <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card side-card">
            <h3>Những câu chuyện gần đây</h3>
            <div className="side-list">
              {state.posts
                .filter(
                  (item) =>
                    item.status === "published" &&
                    item.id !== post.id &&
                    item.categoryId === post.categoryId,
                )
                .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                .slice(0, 3)
                .map((item) => (
                  <Link href={`/community/${item.slug}`} key={item.id}>
                    <span>{item.title}</span>
                    <ChevronRight size={14} />
                  </Link>
                ))}
            </div>
          </div>
        </aside>
      </div>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Xóa câu chuyện này?"
        description="Bài viết, bình luận và liên kết lưu của bài sẽ được xóa trên trình duyệt này. Thao tác không thể hoàn tác."
        confirmLabel="Xóa bài viết"
        destructive
        onConfirm={deletePost}
      />
    </>
  );
}

"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, EyeOff, Flag, ShieldCheck, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Breadcrumb,
  EmptyState,
  PageHeading,
  RequireUser,
} from "@/components/shared/common";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useDemo } from "@/features/demo/demo-provider";
import { displayDate } from "@/lib/format";
import { postStatusLabels } from "@/lib/labels";
import type { PostStatus } from "@/types/domain";

export function ModerationPage() {
  return (
    <RequireUser>
      <ModerationContent />
    </RequireUser>
  );
}
function ModerationContent() {
  const { user, state, setState, notify } = useDemo();
  const [tab, setTab] = useState("posts");
  const [status, setStatus] = useState("pending");
  const [action, setAction] = useState<{
    id: string;
    status: PostStatus;
  } | null>(null);
  const [note, setNote] = useState("");
  const [deleteComment, setDeleteComment] = useState<string | null>(null);
  if (user!.role !== "moderator")
    return (
      <EmptyState
        title="Khu vực kiểm duyệt demo"
        description="Để thử duyệt bài và xử lý báo cáo, hãy đăng xuất rồi chọn tài khoản kiểm duyệt tại trang Đăng nhập."
        action={
          <Link href="/profile" className="button">
            Về trang cá nhân
          </Link>
        }
      />
    );
  const posts = state.posts.filter(
    (post) => status === "all" || post.status === status,
  );
  const reports = state.reports.filter((report) => !report.resolved);
  function apply() {
    if (
      !action ||
      user!.role !== "moderator" ||
      (action.status !== "published" && note.trim().length < 10)
    )
      return;
    setState((current) => ({
      ...current,
      posts: current.posts.map((post) =>
        post.id === action.id
          ? {
              ...post,
              status: action.status,
              moderationNote: note.trim() || undefined,
            }
          : post,
      ),
    }));
    notify(
      action.status === "published"
        ? "Đã duyệt bài vào cộng đồng demo."
        : "Đã cập nhật trạng thái và ghi chú kiểm duyệt.",
    );
    setAction(null);
    setNote("");
  }
  return (
    <>
      <Breadcrumb
        items={[
          { label: "Cá nhân", href: "/profile" },
          { label: "Kiểm duyệt demo" },
        ]}
      />
      <PageHeading
        eyebrow="CÙNG GIỮ GÓC CHIA SẺ RÕ RÀNG"
        title="Kiểm duyệt nội dung"
        description="Mô phỏng quy trình xem xét bài và báo cáo. Thay đổi chỉ tác động đến dữ liệu trên trình duyệt hiện tại."
      />
      <div className="chips" style={{ marginBottom: 22 }}>
        <button
          className={`chip ${tab === "posts" ? "selected" : ""}`}
          aria-pressed={tab === "posts"}
          onClick={() => setTab("posts")}
        >
          <ShieldCheck size={14} />
          Bài viết (
          {state.posts.filter((post) => post.status === "pending").length} chờ
          duyệt)
        </button>
        <button
          className={`chip ${tab === "reports" ? "selected" : ""}`}
          aria-pressed={tab === "reports"}
          onClick={() => setTab("reports")}
        >
          <Flag size={13} />
          Báo cáo ({reports.length})
        </button>
      </div>
      {tab === "posts" ? (
        <>
          <div className="filter-bar">
            <select
              aria-label="Lọc trạng thái kiểm duyệt"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="all">Tất cả trạng thái</option>
              {Object.entries(postStatusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="stack" style={{ gap: 16 }}>
            {posts.map((post) => (
              <article className="card moderation-card" key={post.id}>
                <div className="row between">
                  <span className={`status-label ${post.status}`}>
                    {postStatusLabels[post.status]}
                  </span>
                  <span className="text-small muted">
                    {displayDate(post.createdAt)}
                  </span>
                </div>
                <h3>
                  <Link href={`/community/${post.slug}`}>{post.title}</Link>
                </h3>
                <p>{post.story}</p>
                {post.moderationNote && (
                  <p style={{ marginTop: 10 }}>
                    Ghi chú: {post.moderationNote}
                  </p>
                )}
                <div className="moderation-actions">
                  <Link
                    href={`/community/${post.slug}`}
                    className="button button-secondary button-small"
                  >
                    Đọc toàn bộ
                  </Link>
                  {post.status !== "published" && (
                    <button
                      className="button button-small"
                      onClick={() => {
                        setNote("");
                        setAction({ id: post.id, status: "published" });
                      }}
                    >
                      <Check size={13} />
                      Duyệt bài
                    </button>
                  )}
                  {post.status === "pending" && (
                    <button
                      className="button button-secondary button-small"
                      onClick={() => {
                        setNote("");
                        setAction({ id: post.id, status: "rejected" });
                      }}
                    >
                      <X size={13} />
                      Yêu cầu chỉnh sửa
                    </button>
                  )}
                  {post.status === "published" && (
                    <button
                      className="button button-secondary button-small"
                      onClick={() => {
                        setNote("");
                        setAction({ id: post.id, status: "hidden" });
                      }}
                    >
                      <EyeOff size={13} />
                      Ẩn bài
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
          {!posts.length && (
            <EmptyState
              title="Đã xem hết bài ở trạng thái này"
              description="Chọn một trạng thái khác để tiếp tục kiểm tra nội dung."
            />
          )}
        </>
      ) : (
        <div className="stack">
          {reports.length ? (
            reports.map((report) => {
              const post =
                report.type === "post"
                  ? state.posts.find((item) => item.id === report.contentId)
                  : undefined;
              const comment =
                report.type === "comment"
                  ? state.comments.find((item) => item.id === report.contentId)
                  : undefined;
              return (
                <article className="card moderation-card" key={report.id}>
                  <span className="pill orange">
                    {report.type === "post"
                      ? "Báo cáo bài viết"
                      : "Báo cáo bình luận"}
                  </span>
                  <h3>{report.reason}</h3>
                  <p>
                    {post?.title ??
                      comment?.content ??
                      "Nội dung không còn tồn tại."}
                  </p>
                  <div className="moderation-actions">
                    {post && (
                      <>
                        <Link
                          href={`/community/${post.slug}`}
                          className="button button-small button-secondary"
                        >
                          Xem bài
                        </Link>
                        <button
                          className="button button-small button-secondary"
                          onClick={() => {
                            setNote(report.reason);
                            setAction({ id: post.id, status: "hidden" });
                          }}
                        >
                          Ẩn bài
                        </button>
                      </>
                    )}
                    {comment && (
                      <button
                        className="button button-small button-secondary"
                        onClick={() => setDeleteComment(comment.id)}
                      >
                        Xóa bình luận
                      </button>
                    )}
                    <button
                      className="button button-small"
                      onClick={() => {
                        setState((current) => ({
                          ...current,
                          reports: current.reports.map((item) =>
                            item.id === report.id
                              ? { ...item, resolved: true }
                              : item,
                          ),
                        }));
                        notify("Đã đánh dấu báo cáo được xem xét.");
                      }}
                    >
                      Đánh dấu đã xem xét
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <EmptyState
              title="Chưa có báo cáo chờ xem xét"
              description="Báo cáo gửi từ bài viết hoặc bình luận sẽ xuất hiện tại đây."
            />
          )}
        </div>
      )}
      <Dialog
        open={!!action}
        onOpenChange={(open) => {
          if (!open) setAction(null);
        }}
      >
        <DialogContent className="dialog-wide">
          <DialogHeader>
            <DialogTitle>
              {action?.status === "published"
                ? "Duyệt bài vào cộng đồng?"
                : action?.status === "hidden"
                  ? "Ẩn bài chia sẻ?"
                  : "Gửi yêu cầu chỉnh sửa"}
            </DialogTitle>
            <DialogDescription>
              {action?.status === "published"
                ? "Bài sẽ hiển thị với mọi tài khoản demo trên trình duyệt này."
                : "Ghi rõ lý do để chủ bài hiểu và có thể bổ sung nội dung."}
            </DialogDescription>
          </DialogHeader>
          {action?.status !== "published" && (
            <div className="form-field">
              <label htmlFor="moderation-note">Lý do (ít nhất 10 ký tự)</label>
              <textarea
                id="moderation-note"
                className="field-input"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={1000}
              />
            </div>
          )}
          <div className="form-actions">
            <button
              className="button button-secondary"
              onClick={() => setAction(null)}
            >
              Hủy
            </button>
            <button
              className="button"
              disabled={
                action?.status !== "published" && note.trim().length < 10
              }
              onClick={apply}
            >
              Xác nhận
            </button>
          </div>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={!!deleteComment}
        onOpenChange={(open) => {
          if (!open) setDeleteComment(null);
        }}
        title="Xóa bình luận bị báo cáo?"
        description="Bình luận và các trả lời trực tiếp sẽ được xóa khỏi bản demo."
        confirmLabel="Xóa bình luận"
        destructive
        onConfirm={() => {
          setState((current) => ({
            ...current,
            comments: current.comments.filter(
              (comment) =>
                comment.id !== deleteComment &&
                comment.parentId !== deleteComment,
            ),
            reports: current.reports.map((report) =>
              report.contentId === deleteComment && report.type === "comment"
                ? { ...report, resolved: true }
                : report,
            ),
          }));
          notify("Đã xóa bình luận trong bản demo.");
        }}
      />
    </>
  );
}

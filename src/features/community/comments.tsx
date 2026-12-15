"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Send, Trash2 } from "lucide-react";
import { Avatar, DemoBadge, FieldError } from "@/components/shared/common";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useDemo } from "@/features/demo/demo-provider";
import { displayDate, makeId } from "@/lib/format";
import { ReportButton } from "@/features/community/report-dialog";
import type { Comment, CommunityPost } from "@/types/domain";

export function Comments({ post }: { post: CommunityPost }) {
  const { state, setState, user, notify } = useDemo();
  const [replyId, setReplyId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const comments = state.comments.filter(
    (comment) => comment.postId === post.id,
  );
  function render(comment: Comment, reply = false) {
    const author = state.users.find((member) => member.id === comment.authorId);
    return (
      <div key={comment.id}>
        <article className="comment-item">
          <Avatar user={author} small />
          <div className="comment-content">
            <div className="comment-meta">
              <strong>{author?.name ?? "Thành viên"}</strong>
              {comment.demo && <DemoBadge />}
              <span>{displayDate(comment.createdAt)}</span>
            </div>
            <p>{comment.content}</p>
            <div className="row" style={{ gap: 14 }}>
              {!reply && post.status === "published" && (
                <button
                  className="comment-reply"
                  onClick={() =>
                    setReplyId(replyId === comment.id ? null : comment.id)
                  }
                >
                  Trả lời
                </button>
              )}
              <ReportButton type="comment" contentId={comment.id} />
              {user?.id === comment.authorId && (
                <button
                  className="report-button"
                  aria-label="Xóa bình luận"
                  onClick={() => setDeleteId(comment.id)}
                >
                  <Trash2 size={11} />
                  Xóa
                </button>
              )}
            </div>
            {replyId === comment.id &&
              (user ? (
                <CommentForm
                  postId={post.id}
                  parentId={comment.id}
                  onDone={() => setReplyId(null)}
                />
              ) : (
                <p className="text-small muted" style={{ marginTop: 12 }}>
                  <Link
                    className="text-link"
                    href={`/login?next=${encodeURIComponent(`/community/${post.slug}`)}`}
                  >
                    Đăng nhập demo
                  </Link>{" "}
                  để trả lời.
                </p>
              ))}
          </div>
        </article>
        {!reply && (
          <div className="replies">
            {comments
              .filter((child) => child.parentId === comment.id)
              .map((child) => render(child, true))}
          </div>
        )}
      </div>
    );
  }
  return (
    <section className="card article-card" id="comments">
      <h2>
        Góc trao đổi{" "}
        <span className="muted" style={{ fontSize: 13, fontWeight: 400 }}>
          ({comments.length})
        </span>
      </h2>
      <p className="text-small muted">
        Hỏi thêm điều bạn muốn hiểu. Cùng giữ cuộc trò chuyện rõ ràng và tôn
        trọng.
      </p>
      {post.status !== "published" ? (
        <div className="notice" style={{ marginTop: 16 }}>
          Bình luận sẽ mở khi bài được duyệt.
        </div>
      ) : user ? (
        <CommentForm postId={post.id} />
      ) : (
        <div className="notice" style={{ marginTop: 17 }}>
          <div>
            <p>
              <Link
                href={`/login?next=${encodeURIComponent(`/community/${post.slug}`)}`}
                className="text-link"
              >
                Đăng nhập demo
              </Link>{" "}
              để bình luận hoặc đặt câu hỏi.
            </p>
          </div>
        </div>
      )}
      <div style={{ marginTop: 10 }}>
        {comments
          .filter((comment) => !comment.parentId)
          .map((comment) => render(comment))}
      </div>
      {!comments.length && (
        <p
          className="text-small muted"
          style={{ padding: "24px 0 7px", textAlign: "center" }}
        >
          Chưa có bình luận. Bạn có điều gì muốn hỏi thêm không?
        </p>
      )}
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => {
          if (!open) setDeleteId(null);
        }}
        title="Xóa bình luận này?"
        description="Bình luận và các trả lời trực tiếp sẽ được xóa khỏi bản trải nghiệm trên trình duyệt."
        confirmLabel="Xóa bình luận"
        destructive
        onConfirm={() => {
          const target = state.comments.find((item) => item.id === deleteId);
          if (target?.authorId !== user?.id) return;
          setState((current) => ({
            ...current,
            comments: current.comments.filter(
              (comment) =>
                comment.id !== deleteId && comment.parentId !== deleteId,
            ),
          }));
          notify("Đã xóa bình luận.");
        }}
      />
    </section>
  );
}
function CommentForm({
  postId,
  parentId,
  onDone,
}: {
  postId: string;
  parentId?: string;
  onDone?: () => void;
}) {
  const { user, state, setState, notify } = useDemo();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!user) return;
    if (text.trim().length < 3 || text.trim().length > 2000) {
      setError("Bình luận cần từ 3 đến 2.000 ký tự.");
      return;
    }
    if (
      state.comments.some(
        (comment) =>
          comment.authorId === user.id &&
          comment.postId === postId &&
          comment.content === text.trim() &&
          Date.now() - new Date(comment.createdAt).getTime() < 60000,
      )
    ) {
      setError("Bạn vừa gửi nội dung này. Hãy đợi trước khi gửi lại.");
      return;
    }
    setState((current) => ({
      ...current,
      comments: [
        ...current.comments,
        {
          id: makeId("comment"),
          postId,
          authorId: user.id,
          content: text.trim(),
          parentId,
          createdAt: new Date().toISOString(),
          demo: false,
        },
      ],
    }));
    setText("");
    notify(parentId ? "Đã gửi trả lời." : "Đã gửi bình luận.");
    onDone?.();
  }
  return (
    <form className="comment-form" onSubmit={submit}>
      <textarea
        className="field-input"
        aria-label={parentId ? "Nội dung trả lời" : "Nội dung bình luận"}
        placeholder={
          parentId
            ? "Viết câu trả lời của bạn…"
            : "Chia sẻ một điều hữu ích hoặc đặt câu hỏi…"
        }
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={2000}
        aria-invalid={!!error}
      />
      <FieldError message={error} />
      <div className="comment-submit">
        <button
          className="button button-small"
          type="submit"
          disabled={!text.trim()}
        >
          <Send size={13} />
          {parentId ? "Gửi trả lời" : "Gửi bình luận"}
        </button>
      </div>
    </form>
  );
}

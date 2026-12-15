"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Bookmark,
  Check,
  LogOut,
  NotebookPen,
  PencilLine,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import {
  Avatar,
  Breadcrumb,
  EmptyState,
  FieldError,
  PageHeading,
  RequireUser,
} from "@/components/shared/common";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PostCard } from "@/components/shared/post-card";
import { useDemo } from "@/features/demo/demo-provider";
import { profileSchema } from "@/lib/validation";
import { postStatusLabels } from "@/lib/labels";

export function ProfilePage() {
  return (
    <RequireUser>
      <ProfileContent />
    </RequireUser>
  );
}
function ProfileContent() {
  const { user, state, setState, notify, reset } = useDemo();
  const router = useRouter();
  const [tab, setTab] = useState("info");
  const [resetOpen, setResetOpen] = useState(false);
  const [postStatus, setPostStatus] = useState("all");
  const mine = state.posts.filter((post) => post.authorId === user!.id);
  const incidents = state.incidents.filter(
    (incident) => incident.userId === user!.id,
  );
  const saved = state.saved.filter((item) => item.userId === user!.id);
  return (
    <>
      <Breadcrumb items={[{ label: "Trang cá nhân" }]} />
      <div className="card profile-header">
        <Avatar user={user} />
        <div>
          <div className="eyebrow">GÓC NHỎ CỦA BẠN</div>
          <h1>{user!.name}</h1>
          <p>{user!.school || "Thành viên cộng đồng Xe Ơi"}</p>
          <p>{user!.vehicle || "Cùng hiểu xe, an tâm đi."}</p>
        </div>
        <div className="heading-action" style={{ marginLeft: "auto" }}>
          <button
            className="button button-secondary"
            onClick={() => {
              setState((current) => ({ ...current, userId: null }));
              notify("Đã đăng xuất tài khoản demo.");
              router.push("/");
            }}
          >
            <LogOut size={15} />
            Đăng xuất
          </button>
        </div>
      </div>
      <div className="profile-stats">
        <div className="card stat-card">
          <PencilLine size={23} style={{ color: "#b3c49b" }} />
          <div>
            <strong>{mine.length}</strong>
            <span>Câu chuyện của bạn</span>
          </div>
        </div>
        <div className="card stat-card">
          <NotebookPen size={23} style={{ color: "#b3c49b" }} />
          <div>
            <strong>{incidents.length}</strong>
            <span>Ghi chép sự cố</span>
          </div>
        </div>
        <div className="card stat-card">
          <Bookmark size={23} style={{ color: "#b3c49b" }} />
          <div>
            <strong>{saved.length}</strong>
            <span>Nội dung đã lưu</span>
          </div>
        </div>
      </div>
      <div className="profile-tabs" aria-label="Nội dung trang cá nhân">
        {[
          ["info", "Thông tin của tôi"],
          ["posts", "Bài viết của tôi"],
          ["settings", "Bản trải nghiệm"],
        ].map(([value, label]) => (
          <button
            key={value}
            className={`profile-tab ${tab === value ? "active" : ""}`}
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "info" && <ProfileForm />}
      {tab === "posts" && (
        <>
          <div className="filter-bar">
            <select
              aria-label="Trạng thái bài viết của tôi"
              value={postStatus}
              onChange={(event) => setPostStatus(event.target.value)}
            >
              <option value="all">Tất cả trạng thái</option>
              {Object.entries(postStatusLabels).map(([status, label]) => (
                <option key={status} value={status}>
                  {label}
                </option>
              ))}
            </select>
            <Link
              href="/community/new"
              className="button"
              style={{ marginLeft: "auto" }}
            >
              <PencilLine size={14} />
              Viết câu chuyện mới
            </Link>
          </div>
          <div className="post-feed">
            {mine
              .filter(
                (post) => postStatus === "all" || post.status === postStatus,
              )
              .map((post) => (
                <div key={post.id}>
                  <div className="row between" style={{ marginBottom: 9 }}>
                    <span className={`status-label ${post.status}`}>
                      {postStatusLabels[post.status]}
                    </span>
                    <Link
                      className="text-link"
                      href={`/community/${post.slug}/edit`}
                    >
                      <PencilLine size={12} />
                      Chỉnh sửa
                    </Link>
                  </div>
                  <PostCard post={post} />
                </div>
              ))}
          </div>
          {!mine.filter(
            (post) => postStatus === "all" || post.status === postStatus,
          ).length && (
            <EmptyState
              title="Chưa có câu chuyện ở trạng thái này"
              description="Kể lại một trải nghiệm và bài học của bạn cùng chiếc xe."
              action={
                <Link href="/community/new" className="button">
                  Chia sẻ trải nghiệm
                </Link>
              }
            />
          )}
        </>
      )}
      {tab === "settings" && (
        <div className="content-layout">
          <section className="card article-card">
            <h2>Không gian trải nghiệm của bạn</h2>
            <p>
              Đây là frontend MVP. Hồ sơ, bài viết, bình luận, ghi chép và nội
              dung đã lưu được giữ trên trình duyệt hiện tại. Đăng nhập mô phỏng
              phục vụ việc thử các màn hình, chưa có xác thực máy chủ.
            </p>
            <p>
              Bạn có thể chuyển tài khoản bằng cách đăng xuất rồi chọn một tài
              khoản demo tại trang Đăng nhập. Dữ liệu vẫn được giữ trên trình
              duyệt.
            </p>
            {user!.role === "moderator" && (
              <Link
                className="button button-secondary"
                style={{ marginTop: 20 }}
                href="/moderation"
              >
                <ShieldCheck size={15} />
                Mở kiểm duyệt demo
              </Link>
            )}
            <div
              style={{
                borderTop: "1px solid #e8eddf",
                paddingTop: 23,
                marginTop: 25,
              }}
            >
              <h3>Đặt lại dữ liệu demo</h3>
              <p>
                Thao tác này xóa các thay đổi đã tạo trong Xe Ơi trên trình
                duyệt và đưa bộ dữ liệu mẫu về trạng thái ban đầu, bao gồm các
                tài khoản tự tạo.
              </p>
              <button
                className="button button-secondary"
                style={{ marginTop: 17 }}
                onClick={() => setResetOpen(true)}
              >
                <RotateCcw size={14} />
                Đặt lại bản demo
              </button>
            </div>
          </section>
          <aside className="home-tip">
            <h3>Thử một hành trình mới</h3>
            <p>
              Tra cứu triệu chứng → lưu nội dung → ghi sự cố → chia sẻ trải
              nghiệm. Mỗi bước giúp bạn khám phá một phần ứng dụng.
            </p>
            <Link href="/symptoms">Bắt đầu từ triệu chứng →</Link>
          </aside>
        </div>
      )}
      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Đặt lại bản trải nghiệm?"
        description="Tất cả dữ liệu bạn đã tạo trong Xe Ơi trên trình duyệt này sẽ bị xóa. Tài khoản demo và các nội dung mẫu được khôi phục. Không thể hoàn tác."
        confirmLabel="Đặt lại dữ liệu"
        destructive
        onConfirm={reset}
      />
    </>
  );
}
function ProfileForm() {
  const { user, setState, notify } = useDemo();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user!.name,
      school: user!.school,
      vehicle: user!.vehicle,
      bio: user!.bio,
    },
  });
  return (
    <div className="content-layout">
      <form
        className="card editor-form"
        onSubmit={handleSubmit((values) => {
          setState((current) => ({
            ...current,
            users: current.users.map((member) =>
              member.id === user!.id ? { ...member, ...values } : member,
            ),
          }));
          notify("Đã cập nhật thông tin của bạn.");
        })}
        noValidate
      >
        <h2>Thông tin của tôi</h2>
        <div className="profile-fields">
          {[
            { name: "name" as const, label: "Tên hiển thị" },
            { name: "school" as const, label: "Trường học" },
            { name: "vehicle" as const, label: "Chiếc xe của bạn" },
          ].map((field) => (
            <div className="form-field" key={field.name}>
              <label htmlFor={`profile-${field.name}`}>{field.label}</label>
              <input
                id={`profile-${field.name}`}
                className="field-input"
                {...register(field.name)}
                aria-invalid={!!errors[field.name]}
              />
              <FieldError message={errors[field.name]?.message} />
            </div>
          ))}
          <div className="form-field">
            <label htmlFor="profile-email">Email demo</label>
            <input
              id="profile-email"
              className="field-input"
              value={user!.email}
              disabled
            />
            <span className="form-help">
              Email được dùng để nhận diện tài khoản demo.
            </span>
          </div>
          <div className="form-field full-width">
            <label htmlFor="profile-bio">Một chút về bạn</label>
            <textarea
              id="profile-bio"
              className="field-input"
              {...register("bio")}
              maxLength={400}
            />
            <FieldError message={errors.bio?.message} />
          </div>
        </div>
        <div className="form-actions">
          <button className="button" type="submit" disabled={isSubmitting}>
            <Check size={15} />
            Lưu thông tin
          </button>
        </div>
      </form>
      <aside className="home-tip">
        <h3>Mỗi người một câu chuyện.</h3>
        <p>
          Thông tin hồ sơ giúp những người bạn trong cộng đồng hiểu thêm về
          người đang chia sẻ.
        </p>
        <p style={{ marginTop: 10 }}>
          Hãy dùng thông tin giả lập khi thử bản frontend này.
        </p>
      </aside>
    </div>
  );
}

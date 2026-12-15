"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Eye, Send, ShieldCheck } from "lucide-react";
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
  FieldError,
  PageHeading,
  RequireUser,
} from "@/components/shared/common";
import { ImageUpload } from "@/components/shared/image-upload";
import { symptoms } from "@/data/knowledge";
import { useDemo } from "@/features/demo/demo-provider";
import { currency, makeId } from "@/lib/format";
import { postSchema, type PostFormValues } from "@/lib/validation";
import type { CommunityPost } from "@/types/domain";

export function PostEditor({ slug }: { slug?: string }) {
  return (
    <RequireUser>
      <EditorBody key={slug ?? "new"} slug={slug} />
    </RequireUser>
  );
}
function EditorBody({ slug }: { slug?: string }) {
  const { user, state, setState, notify } = useDemo();
  const router = useRouter();
  const existing = state.posts.find((post) => post.slug === slug);
  const [image, setImage] = useState(existing?.image);
  const [preview, setPreview] = useState<PostFormValues | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: existing?.title ?? "",
      story: existing?.story ?? "",
      resolution: existing?.resolution ?? "",
      parts: existing?.parts ?? "",
      lesson: existing?.lesson ?? "",
      symptomIds: existing?.symptomIds ?? [],
      vehicleType: existing?.vehicleType ?? "Xe số",
      vehicleModel: existing?.vehicleModel ?? user?.vehicle ?? "",
      cost:
        existing?.cost === null || existing?.cost === undefined
          ? ""
          : String(existing.cost),
    },
  });
  if (slug && (!existing || existing.authorId !== user?.id))
    return (
      <EmptyState
        title="Bạn chưa thể sửa bài này"
        description="Bạn chỉ có thể chỉnh sửa bài viết của chính mình trong bản demo."
        action={
          <Link href="/profile" className="button">
            Về trang cá nhân
          </Link>
        }
      />
    );
  function publish() {
    if (
      !preview ||
      !user ||
      submitting ||
      !postSchema.safeParse(preview).success
    )
      return;
    if (
      !existing &&
      state.posts.some(
        (post) =>
          post.authorId === user.id &&
          post.title === preview.title &&
          Date.now() - new Date(post.createdAt).getTime() < 60000,
      )
    ) {
      notify(
        "Bạn vừa gửi một bài có cùng tiêu đề. Hãy kiểm tra trong trang cá nhân.",
        true,
      );
      return;
    }
    setSubmitting(true);
    const id = existing?.id ?? makeId("post");
    const post: CommunityPost = {
      id,
      slug: existing?.slug ?? id,
      authorId: user.id,
      ...preview,
      cost: preview.cost === "" ? null : Number(preview.cost),
      categoryId: symptoms.find(
        (symptom) => symptom.id === preview.symptomIds[0],
      )!.categoryId,
      status: "pending",
      helpful: existing?.helpful ?? 0,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      demo: existing?.demo ?? false,
      image,
    };
    setState((current) => ({
      ...current,
      posts: existing
        ? current.posts.map((item) => (item.id === existing.id ? post : item))
        : [post, ...current.posts],
    }));
    notify(
      existing
        ? "Đã cập nhật và gửi bài chờ duyệt lại."
        : "Đã gửi bài chia sẻ. Bài đang chờ duyệt demo.",
    );
    router.push(`/community/${post.slug}`);
  }
  return (
    <>
      <Breadcrumb
        items={[
          { label: "Cộng đồng", href: "/community" },
          { label: existing ? "Chỉnh sửa bài" : "Chia sẻ trải nghiệm" },
        ]}
      />
      <PageHeading
        eyebrow="CÂU CHUYỆN CỦA BẠN CÓ THỂ HỮU ÍCH"
        title={
          existing ? "Viết tiếp câu chuyện của bạn." : "Kể một chuyện xe nhé."
        }
        description="Chia sẻ rõ điều bạn gặp, cách đã xử lý và bài học mang theo. Các trường có dấu * là bắt buộc."
      />
      <div className="editor-layout">
        <form
          className="card editor-form"
          onSubmit={handleSubmit(setPreview)}
          noValidate
        >
          <h2>Những điều bạn muốn chia sẻ</h2>
          <div className="form-field">
            <label htmlFor="post-title">
              Tiêu đề câu chuyện <span className="required">*</span>
            </label>
            <input
              id="post-title"
              className="field-input"
              placeholder="Một tiêu đề dễ hiểu về trải nghiệm của bạn"
              {...register("title")}
              aria-invalid={!!errors.title}
              maxLength={160}
            />
            <FieldError message={errors.title?.message} />
          </div>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="post-vehicle-type">Loại xe</label>
              <select
                id="post-vehicle-type"
                className="field-input"
                {...register("vehicleType")}
              >
                <option>Xe số</option>
                <option>Xe tay ga</option>
                <option>Xe côn tay</option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="post-model">
                Dòng xe <span>(không bắt buộc)</span>
              </label>
              <input
                id="post-model"
                className="field-input"
                placeholder="Ví dụ: Honda Wave Alpha"
                {...register("vehicleModel")}
              />
            </div>
          </div>
          <fieldset className="form-field">
            <legend className="form-label" style={{ marginBottom: 12 }}>
              Triệu chứng ban đầu <span className="required">*</span>
            </legend>
            <div className="checkbox-list">
              {symptoms.map((symptom) => (
                <label className="checkbox-option" key={symptom.id}>
                  <input
                    type="checkbox"
                    value={symptom.id}
                    {...register("symptomIds")}
                  />
                  {symptom.title}
                </label>
              ))}
            </div>
            <FieldError message={errors.symptomIds?.message} />
          </fieldset>
          {[
            {
              name: "story" as const,
              label: "Chuyện đã xảy ra như thế nào?",
              placeholder:
                "Thời điểm, hoàn cảnh và những dấu hiệu bạn quan sát được…",
            },
            {
              name: "resolution" as const,
              label: "Bạn đã xử lý ra sao?",
              placeholder:
                "Kể rõ cách bạn đã xử lý và điều được giải thích khi kiểm tra…",
            },
            {
              name: "parts" as const,
              label: "Linh kiện được sửa hoặc thay",
              placeholder:
                "Ghi tên linh kiện hoặc “Chưa xác định / Không thay”…",
            },
          ].map((field) => (
            <div className="form-field" key={field.name}>
              <label htmlFor={`post-${field.name}`}>
                {field.label} <span className="required">*</span>
              </label>
              <textarea
                id={`post-${field.name}`}
                className="field-input"
                placeholder={field.placeholder}
                {...register(field.name)}
                aria-invalid={!!errors[field.name]}
                style={field.name === "parts" ? { minHeight: 70 } : undefined}
              />
              <FieldError message={errors[field.name]?.message} />
            </div>
          ))}
          <div className="form-field">
            <label htmlFor="post-cost">
              Chi phí đã chi trả <span>(VND, không bắt buộc)</span>
            </label>
            <input
              id="post-cost"
              className="field-input"
              type="text"
              inputMode="numeric"
              placeholder="Ví dụ: 150000 — để trống nếu chưa có thông tin"
              {...register("cost")}
              aria-invalid={!!errors.cost}
            />
            <FieldError message={errors.cost?.message} />
            <span className="form-help">
              Ghi 0 nếu không phát sinh chi phí; để trống nếu chưa biết.
            </span>
          </div>
          <div className="form-field">
            <label htmlFor="post-lesson">
              Bài học bạn mang theo <span className="required">*</span>
            </label>
            <textarea
              id="post-lesson"
              className="field-input"
              placeholder="Bạn sẽ làm gì khác đi nếu gặp lại tình huống này?"
              {...register("lesson")}
              aria-invalid={!!errors.lesson}
            />
            <FieldError message={errors.lesson?.message} />
          </div>
          <div className="form-field">
            <span className="form-label">
              Ảnh minh họa <span className="muted">(không bắt buộc)</span>
            </span>
            <ImageUpload value={image} onChange={setImage} />
          </div>
          <div className="form-actions">
            <Link href="/community" className="button button-secondary">
              <ArrowLeft size={14} />
              Quay lại
            </Link>
            <button className="button" type="submit">
              <Eye size={15} />
              Xem trước bài viết
            </button>
          </div>
        </form>
        <aside className="stack">
          <div className="home-tip">
            <ShieldCheck size={26} style={{ color: "#a3b58b" }} />
            <h3>Một chia sẻ có trách nhiệm</h3>
            <p>
              Kể trải nghiệm cá nhân, không khẳng định xe khác có cùng nguyên
              nhân.
            </p>
            <p style={{ marginTop: 10 }}>
              Phân biệt điều bạn quan sát với điều được người kiểm tra xác nhận.
              Không chia sẻ thao tác sửa chữa nguy hiểm.
            </p>
          </div>
          <div className="card side-card">
            <h3>Sau khi bạn gửi bài</h3>
            <p>
              Bài có trạng thái “Chờ duyệt”. Bạn xem và sửa bài trong trang Cá
              nhân; tài khoản kiểm duyệt demo có thể duyệt bài để xuất hiện ở
              cộng đồng.
            </p>
            <p style={{ marginTop: 10 }}>
              Nội dung chỉ lưu trong trình duyệt bạn đang dùng.
            </p>
          </div>
        </aside>
      </div>
      <Dialog
        open={!!preview}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
      >
        <DialogContent className="dialog-wide">
          <DialogHeader>
            <DialogTitle>Xem trước câu chuyện</DialogTitle>
            <DialogDescription>
              Đọc lại trước khi gửi. Bài sẽ chuyển sang trạng thái chờ duyệt.
            </DialogDescription>
          </DialogHeader>
          {preview && (
            <div className="preview-panel">
              <h2>{preview.title}</h2>
              {image && (
                <Image
                  className="upload-preview"
                  src={image}
                  alt="Ảnh minh họa bài chia sẻ"
                  width={720}
                  height={230}
                  unoptimized
                />
              )}
              <h3>Chuyện đã xảy ra</h3>
              <p>{preview.story}</p>
              <h3>Cách mình xử lý</h3>
              <p>{preview.resolution}</p>
              <h3>Linh kiện và chi phí</h3>
              <p>
                {preview.parts}
                <br />
                {preview.cost === ""
                  ? "Chưa có thông tin chi phí"
                  : currency(Number(preview.cost))}
              </p>
              <h3>Bài học mang theo</h3>
              <p>{preview.lesson}</p>
            </div>
          )}
          <div className="form-actions">
            <button
              className="button button-secondary"
              onClick={() => setPreview(null)}
            >
              Sửa lại
            </button>
            <button className="button" disabled={submitting} onClick={publish}>
              <Send size={14} />
              {submitting ? "Đang gửi…" : "Gửi bài chờ duyệt"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

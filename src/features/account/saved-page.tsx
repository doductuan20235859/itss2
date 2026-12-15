"use client";
import Link from "next/link";
import { useState } from "react";
import { Bookmark } from "lucide-react";
import {
  Breadcrumb,
  EmptyState,
  PageHeading,
  RequireUser,
  SaveButton,
  SectionTitle,
} from "@/components/shared/common";
import { PostCard } from "@/components/shared/post-card";
import { guides, symptoms } from "@/data/knowledge";
import { useDemo } from "@/features/demo/demo-provider";
import { SymptomCard } from "@/features/knowledge/knowledge-browser";
import { GuideLink } from "@/features/knowledge/symptom-detail";
export function SavedPage() {
  return (
    <RequireUser>
      <SavedContent />
    </RequireUser>
  );
}
function SavedContent() {
  const { user, state } = useDemo();
  const [type, setType] = useState("all");
  const mine = state.saved.filter((item) => item.userId === user!.id);
  const savedSymptoms = symptoms.filter((symptom) =>
    mine.some(
      (item) => item.type === "symptom" && item.contentId === symptom.id,
    ),
  );
  const savedGuides = guides.filter((guide) =>
    mine.some((item) => item.type === "guide" && item.contentId === guide.id),
  );
  const savedPosts = state.posts.filter(
    (post) =>
      mine.some((item) => item.type === "post" && item.contentId === post.id) &&
      (post.status === "published" ||
        post.authorId === user!.id ||
        user!.role === "moderator"),
  );
  const counts: Record<string, number> = {
    all: savedSymptoms.length + savedGuides.length + savedPosts.length,
    symptom: savedSymptoms.length,
    guide: savedGuides.length,
    post: savedPosts.length,
  };
  return (
    <>
      <Breadcrumb items={[{ label: "Nội dung đã lưu" }]} />
      <PageHeading
        eyebrow="GIỮ LẠI NHỮNG ĐIỀU HỮU ÍCH"
        title="Để dành cho những lần cần."
        description="Những kiến thức và câu chuyện bạn đã lưu. Mở lại bất cứ khi nào muốn tìm hiểu thêm."
        action={
          <Link href="/knowledge" className="button button-secondary">
            <Bookmark size={14} />
            Khám phá nội dung
          </Link>
        }
      />
      <div className="chips" style={{ marginBottom: 26 }}>
        {[
          ["all", "Tất cả"],
          ["symptom", "Triệu chứng"],
          ["guide", "Hướng dẫn"],
          ["post", "Câu chuyện"],
        ].map(([value, label]) => (
          <button
            className={`chip ${type === value ? "selected" : ""}`}
            aria-pressed={type === value}
            key={value}
            onClick={() => setType(value)}
          >
            {label}
            <span className="muted">{counts[value]}</span>
          </button>
        ))}
      </div>
      {counts[type] === 0 ? (
        <EmptyState
          title="Chưa có nội dung được lưu ở đây"
          description="Nhấn biểu tượng đánh dấu trên triệu chứng, hướng dẫn hoặc bài chia sẻ để dễ dàng tìm lại."
          action={
            <Link href="/symptoms" className="button">
              Tìm điều hữu ích đầu tiên
            </Link>
          }
        />
      ) : (
        <div className="stack">
          {(type === "all" || type === "symptom") && !!savedSymptoms.length && (
            <section>
              <SectionTitle title="Triệu chứng đã lưu" />
              <div className="symptom-grid">
                {savedSymptoms.map((symptom) => (
                  <SymptomCard key={symptom.id} symptom={symptom} />
                ))}
              </div>
            </section>
          )}
          {(type === "all" || type === "guide") && !!savedGuides.length && (
            <section>
              <SectionTitle title="Hướng dẫn đã lưu" />
              <div className="stack" style={{ gap: 12 }}>
                {savedGuides.map((guide) => (
                  <div className="row" key={guide.id}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <GuideLink guide={guide} />
                    </div>
                    <SaveButton type="guide" id={guide.id} compact />
                  </div>
                ))}
              </div>
            </section>
          )}
          {(type === "all" || type === "post") && !!savedPosts.length && (
            <section>
              <SectionTitle title="Câu chuyện đã lưu" />
              <div className="post-grid">
                {savedPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </>
  );
}

"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import {
  Breadcrumb,
  CategoryIcon,
  EmptyState,
  PageHeading,
} from "@/components/shared/common";
import { PostCard } from "@/components/shared/post-card";
import {
  causes,
  guides,
  questions,
  repairs,
  symptoms,
  symptomKeywords,
} from "@/data/knowledge";
import { useDemo } from "@/features/demo/demo-provider";
import { matches } from "@/lib/format";
import type { CategoryId } from "@/types/domain";

export function SearchPage() {
  const params = useSearchParams();
  const query = params.get("q")?.trim() ?? "";
  return <SearchPageContent key={query} query={query} />;
}

function SearchPageContent({ query }: { query: string }) {
  const router = useRouter();
  const { state } = useDemo();
  const [input, setInput] = useState(query);
  const [tab, setTab] = useState("all");
  const [limit, setLimit] = useState(10);
  const entries: {
    title: string;
    description: string;
    kind: string;
    categoryId: CategoryId;
    href: string;
  }[] = [
    ...symptoms.map((symptom) => ({
      title: symptom.title,
      description: symptom.summary,
      kind: "Triệu chứng",
      categoryId: symptom.categoryId,
      href: `/symptoms/${symptom.slug}`,
    })),
    ...causes.map((cause) => {
      const symptom = symptoms.find((item) =>
        item.causeIds.includes(cause.id),
      )!;
      return {
        title: cause.name,
        description: `${cause.description} ${cause.sign}`,
        kind: "Nguyên nhân có thể liên quan",
        categoryId: symptom.categoryId,
        href: `/symptoms/${symptom.slug}`,
      };
    }),
    ...guides.map((guide) => ({
      title: guide.title,
      description: guide.steps
        .map((step) => `${step.title} ${step.detail}`)
        .join(" "),
      kind: "Hướng dẫn quan sát",
      categoryId: guide.categoryId,
      href: `/guides/${guide.slug}`,
    })),
    ...repairs.map((repair) => ({
      title: repair.name,
      description: `${repair.reason} ${repair.part}`,
      kind: "Phương án tham khảo",
      categoryId: repair.categoryId,
      href: `/symptoms/${symptoms.find((symptom) => symptom.repairIds.includes(repair.id))!.slug}`,
    })),
    ...questions.map((question) => ({
      title: question.question,
      description: question.why,
      kind: "Câu hỏi dành cho thợ",
      categoryId: question.categoryId,
      href: `/symptoms/${symptoms.find((symptom) => symptom.questionIds.includes(question.id))!.slug}`,
    })),
  ];
  const knowledge = query
    ? entries.filter((entry) =>
        matches(
          `${entry.kind} ${entry.title} ${entry.description} ${entry.kind === "Triệu chứng" ? (symptomKeywords[entry.href.split("/").at(-1)!] ?? []).join(" ") : ""}`,
          query,
        ),
      )
    : [];
  const posts = query
    ? state.posts.filter(
        (post) =>
          post.status === "published" &&
          matches(
            `${post.title} ${post.story} ${post.lesson} ${post.vehicleModel}`,
            query,
          ),
      )
    : [];
  function submit(event: FormEvent) {
    event.preventDefault();
    router.push(`/search?q=${encodeURIComponent(input.trim())}`);
  }
  return (
    <>
      <Breadcrumb items={[{ label: "Tìm kiếm" }]} />
      <PageHeading
        eyebrow="MỘT NƠI ĐỂ TÌM ĐIỀU BẠN CẦN"
        title={query ? `Kết quả cho “${query}”` : "Bạn muốn tìm hiểu điều gì?"}
        description="Tìm trong triệu chứng, nguyên nhân, hướng dẫn, câu hỏi, phương án và những câu chuyện cộng đồng."
      />
      <form className="filter-bar" onSubmit={submit} role="search">
        <label className="search-field">
          <Search size={19} />
          <input
            aria-label="Từ khóa tìm kiếm tổng hợp"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Nhập điều bạn đang quan tâm…"
          />
        </label>
        <button className="button" type="submit">
          Tìm kiếm
        </button>
      </form>
      {!query ? (
        <div className="card panel">
          <h2 style={{ fontSize: 17, marginBottom: 17 }}>
            Một vài điều bạn có thể bắt đầu
          </h2>
          <div className="chips">
            {["Khởi động", "Phanh", "Lốp", "Ắc quy", "Hao xăng"].map((word) => (
              <Link
                key={word}
                className="chip"
                href={`/search?q=${encodeURIComponent(word)}`}
              >
                {word}
                <ArrowUpRight size={12} />
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="chips" style={{ marginTop: 20 }}>
            {[
              ["all", "Tất cả", knowledge.length + posts.length],
              ["knowledge", "Thư viện", knowledge.length],
              ["community", "Cộng đồng", posts.length],
            ].map(([value, label, count]) => (
              <button
                key={value}
                className={`chip ${tab === value ? "selected" : ""}`}
                aria-pressed={tab === value}
                onClick={() => setTab(String(value))}
              >
                {label}
                <span className="muted">{count}</span>
              </button>
            ))}
          </div>
          {(tab === "all"
            ? knowledge.length + posts.length
            : tab === "knowledge"
              ? knowledge.length
              : posts.length) === 0 && (
            <div style={{ marginTop: 25 }}>
              <EmptyState
                title="Chưa tìm thấy nội dung phù hợp"
                description="Thử dùng tên dấu hiệu ngắn gọn hoặc từ khóa như “đề”, “phanh”, “lốp”."
              />
            </div>
          )}
          {tab !== "community" && !!knowledge.length && (
            <section className="search-section">
              <h2>
                Trong thư viện kiến thức{" "}
                <span className="muted">({knowledge.length})</span>
              </h2>
              <div className="stack" style={{ gap: 12 }}>
                {knowledge.slice(0, limit).map((entry, index) => (
                  <article
                    className="search-result"
                    key={`${entry.kind}-${index}`}
                  >
                    <CategoryIcon id={entry.categoryId} size={21} />
                    <div>
                      <span className="pill">{entry.kind}</span>
                      <h3>
                        <Link href={entry.href}>{entry.title}</Link>
                      </h3>
                      <p>
                        {entry.description.length > 190
                          ? `${entry.description.slice(0, 190)}…`
                          : entry.description}
                      </p>
                    </div>
                    <Link href={entry.href} aria-label={`Mở ${entry.title}`}>
                      <ArrowUpRight size={18} />
                    </Link>
                  </article>
                ))}
              </div>
              {knowledge.length > limit && (
                <button
                  className="button button-secondary"
                  style={{ marginTop: 19 }}
                  onClick={() => setLimit(limit + 10)}
                >
                  Xem thêm kết quả thư viện
                </button>
              )}
            </section>
          )}
          {tab !== "knowledge" && !!posts.length && (
            <section className="search-section">
              <h2>
                Trong cộng đồng <span className="muted">({posts.length})</span>
              </h2>
              <div className="post-grid">
                {posts.slice(0, limit).map((post) => (
                  <PostCard post={post} key={post.id} />
                ))}
              </div>
              {posts.length > limit && (
                <button
                  className="button button-secondary"
                  style={{ marginTop: 19 }}
                  onClick={() => setLimit(limit + 10)}
                >
                  Xem thêm câu chuyện
                </button>
              )}
            </section>
          )}
        </>
      )}
    </>
  );
}

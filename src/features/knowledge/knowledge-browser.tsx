"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  ClipboardList,
  Search,
} from "lucide-react";
import {
  Breadcrumb,
  CategoryIcon,
  EmptyState,
  PageHeading,
  SafetyNotice,
  SaveButton,
  SectionTitle,
  SeverityBadge,
} from "@/components/shared/common";
import { Pagination } from "@/components/shared/pagination";
import {
  categories,
  guides,
  questions,
  symptoms,
  symptomKeywords,
} from "@/data/knowledge";
import { matches } from "@/lib/format";
import type { Symptom } from "@/types/domain";

export function SymptomCard({ symptom }: { symptom: Symptom }) {
  return (
    <article className="symptom-card">
      <SaveButton type="symptom" id={symptom.id} compact />
      <CategoryIcon id={symptom.categoryId} />
      <h3>
        <Link href={`/symptoms/${symptom.slug}`}>{symptom.title}</Link>
      </h3>
      <p>{symptom.summary}</p>
      <div className="symptom-card-footer">
        <SeverityBadge level={symptom.severity} />
        <Link href={`/symptoms/${symptom.slug}`}>
          Tìm hiểu <ChevronRight size={12} />
        </Link>
      </div>
    </article>
  );
}
export function KnowledgeOverview() {
  return (
    <>
      <Breadcrumb items={[{ label: "Thư viện kiến thức" }]} />
      <PageHeading
        eyebrow="HIỂU CHIẾC XE CỦA MÌNH"
        title="Thư viện kiến thức"
        description="Từ một dấu hiệu nhỏ đến những câu hỏi đúng. Cùng tìm hiểu theo cách dễ hiểu và có hệ thống."
        action={
          <Link className="button" href="/symptoms">
            <Search size={15} />
            Tra cứu triệu chứng
          </Link>
        }
      />
      <div className="stack">
        <section>
          <SectionTitle
            title="Bạn muốn tìm hiểu bộ phận nào?"
            description="Kiến thức được chia theo 6 nhóm để bạn dễ bắt đầu."
          />
          <div className="category-grid">
            {categories.map((category) => (
              <Link
                href={`/symptoms?category=${category.id}`}
                className="category-card"
                key={category.id}
              >
                <CategoryIcon id={category.id} />
                <h3>{category.name}</h3>
                <p>{category.description}</p>
                <span>
                  {
                    symptoms.filter(
                      (symptom) => symptom.categoryId === category.id,
                    ).length
                  }{" "}
                  triệu chứng
                  <ArrowRight size={15} />
                </span>
              </Link>
            ))}
          </div>
        </section>
        <SafetyNotice />
        <section>
          <SectionTitle
            title="Quan sát an toàn, từng bước một"
            description="Chỉ thực hiện những quan sát phù hợp, không tháo lắp hoặc tự sửa chữa."
          />
          <div className="category-grid">
            {[guides[0], guides[6], guides[12]].map((guide) => (
              <Link
                href={`/guides/${guide.slug}`}
                className="category-card"
                key={guide.id}
              >
                <CategoryIcon id={guide.categoryId} />
                <h3>{guide.title}</h3>
                <p>
                  {guide.steps.length} bước quan sát · khoảng {guide.minutes}{" "}
                  phút
                </p>
                <span>
                  Mở hướng dẫn
                  <ArrowRight size={15} />
                </span>
              </Link>
            ))}
          </div>
        </section>
        <section className="card panel">
          <SectionTitle
            title="Sổ tay câu hỏi cho những lần kiểm tra xe"
            description="Chọn câu hỏi theo tình huống, lưu ý mục đích của từng câu."
          />
          <div className="form-grid">
            {categories.map((category) => (
              <div key={category.id}>
                <h3 style={{ fontSize: 13, marginBottom: 12 }}>
                  <ClipboardList
                    size={15}
                    style={{
                      display: "inline",
                      marginRight: 8,
                      color: "#a5b28b",
                    }}
                  />
                  {category.name}
                </h3>
                <div className="stack" style={{ gap: 9 }}>
                  {questions
                    .filter((question) => question.categoryId === category.id)
                    .slice(0, 2)
                    .map((question) => (
                      <p className="text-small muted" key={question.id}>
                        • {question.question}
                      </p>
                    ))}
                </div>
                <Link
                  href={`/symptoms?category=${category.id}`}
                  className="text-link"
                  style={{ marginTop: 12 }}
                >
                  Xem tình huống liên quan <ChevronRight size={13} />
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
export function KnowledgeBrowser() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const urlQuery = params.get("q") ?? "";
  const category = params.get("category") ?? "all";
  const severity = params.get("severity") ?? "all";
  const parsedPage = Number(params.get("page") ?? "1");
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const [queryInput, setQueryInput] = useState(urlQuery);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    },
    [],
  );

  function updateParams(patch: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (!value || value === "all" || (key === "page" && value === "1")) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const filtered = symptoms.filter(
    (symptom) =>
      (category === "all" || symptom.categoryId === category) &&
      (severity === "all" || symptom.severity === severity) &&
      matches(
        `${symptom.title} ${symptom.summary} ${symptom.signs.join(" ")} ${(symptomKeywords[symptom.id] ?? []).join(" ")}`,
        queryInput,
      ),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / 9));
  const currentPage = Math.min(page, pageCount);
  function reset() {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setQueryInput("");
    router.replace(pathname, { scroll: false });
  }
  return (
    <>
      <Breadcrumb
        items={[
          { label: "Thư viện", href: "/knowledge" },
          { label: "Tra cứu triệu chứng" },
        ]}
      />
      <PageHeading
        eyebrow="BẮT ĐẦU TỪ NHỮNG DẤU HIỆU"
        title="Xe đang có biểu hiện gì?"
        description="Tìm triệu chứng bạn quan sát được để tham khảo nguyên nhân và các bước kiểm tra an toàn."
        action={
          <Link className="button button-secondary" href="/incidents">
            <BookOpen size={15} />
            Ghi lại sự cố
          </Link>
        }
      />
      <div className="filter-bar">
        <label className="search-field">
          <Search size={18} />
          <input
            aria-label="Tìm triệu chứng"
            placeholder="Ví dụ: đề không lên, phanh kêu, lốp non…"
            value={queryInput}
            onChange={(event) => {
              const nextValue = event.target.value;
              setQueryInput(nextValue);
              if (debounceRef.current) clearTimeout(debounceRef.current);
              debounceRef.current = setTimeout(() => {
                updateParams({ q: nextValue.trim() || null, page: null });
              }, 200);
            }}
          />
        </label>
        <select
          aria-label="Mức cảnh báo"
          value={severity}
          onChange={(event) => {
            updateParams({ severity: event.target.value, page: null });
          }}
        >
          <option value="all">Tất cả mức cảnh báo</option>
          <option value="notice">Theo dõi thêm</option>
          <option value="caution">Cần kiểm tra</option>
          <option value="danger">Dừng sử dụng xe</option>
        </select>
      </div>
      <div className="chips" aria-label="Nhóm bộ phận">
        <button
          className={`chip ${category === "all" ? "selected" : ""}`}
          aria-pressed={category === "all"}
          onClick={() => updateParams({ category: null, page: null })}
        >
          Tất cả
        </button>
        {categories.map((item) => (
          <button
            key={item.id}
            className={`chip ${category === item.id ? "selected" : ""}`}
            aria-pressed={category === item.id}
            onClick={() => updateParams({ category: item.id, page: null })}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="results-meta">
        <span>
          Tìm thấy <strong>{filtered.length}</strong> triệu chứng
        </span>
        <button className="text-link" onClick={reset}>
          Xóa bộ lọc
        </button>
      </div>
      {filtered.length ? (
        <>
          <div className="symptom-grid">
            {filtered
              .slice((currentPage - 1) * 9, currentPage * 9)
              .map((symptom) => (
                <SymptomCard key={symptom.id} symptom={symptom} />
              ))}
          </div>
          <Pagination
            page={currentPage}
            total={pageCount}
            onChange={(nextPage) => updateParams({ page: String(nextPage) })}
          />
        </>
      ) : (
        <EmptyState
          action={
            <button className="button button-secondary" onClick={reset}>
              Xem tất cả triệu chứng
            </button>
          }
        />
      )}
      <div style={{ marginTop: 26 }}>
        <SafetyNotice />
      </div>
    </>
  );
}

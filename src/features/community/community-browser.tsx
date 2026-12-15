"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { HeartHandshake, PencilLine, Search, ShieldCheck } from "lucide-react";
import {
  Breadcrumb,
  EmptyState,
  PageHeading,
} from "@/components/shared/common";
import { Pagination } from "@/components/shared/pagination";
import { PostCard } from "@/components/shared/post-card";
import { categories, symptoms } from "@/data/knowledge";
import { matches, normalize } from "@/lib/format";
import { useDemo } from "@/features/demo/demo-provider";

export function CommunityBrowser() {
  const params = useSearchParams();
  const initialQuery = params.get("q") ?? "";
  const initialCategory = params.get("category") ?? "all";
  return (
    <CommunityBrowserContent
      key={`${initialQuery}::${initialCategory}`}
      initialQuery={initialQuery}
      initialCategory={initialCategory}
    />
  );
}

function CommunityBrowserContent({
  initialQuery,
  initialCategory,
}: {
  initialQuery: string;
  initialCategory: string;
}) {
  const { state } = useDemo();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [vehicle, setVehicle] = useState("all");
  const [symptomId, setSymptomId] = useState("all");
  const [cost, setCost] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const filtered = state.posts
    .filter(
      (post) =>
        post.status === "published" &&
        (category === "all" || post.categoryId === category) &&
        (vehicle === "all" || post.vehicleType === vehicle) &&
        (symptomId === "all" || post.symptomIds.includes(symptomId)) &&
        (cost === "all" ||
          (cost === "unknown"
            ? post.cost === null
            : post.cost !== null &&
              (cost === "low"
                ? post.cost < 100000
                : cost === "middle"
                  ? post.cost >= 100000 && post.cost <= 300000
                  : post.cost > 300000))) &&
        matches(
          `${post.title} ${post.story} ${post.lesson} ${post.vehicleModel}`,
          query,
        ),
    )
    .sort((a, b) =>
      sort === "helpful"
        ? b.helpful +
          state.helpful.filter((key) => key.endsWith(`:${b.id}`)).length -
          (a.helpful +
            state.helpful.filter((key) => key.endsWith(`:${a.id}`)).length)
        : sort === "relevance" && query.trim()
          ? Number(normalize(b.title).includes(normalize(query))) -
              Number(normalize(a.title).includes(normalize(query))) ||
            b.createdAt.localeCompare(a.createdAt)
          : b.createdAt.localeCompare(a.createdAt),
    );
  const total = Math.max(1, Math.ceil(filtered.length / 6));
  const current = Math.min(page, total);
  function reset() {
    setQuery("");
    setCategory("all");
    setVehicle("all");
    setSymptomId("all");
    setCost("all");
    setSort("newest");
    setPage(1);
  }
  return (
    <>
      <Breadcrumb items={[{ label: "Cộng đồng" }]} />
      <PageHeading
        eyebrow="CHUYỆN XE, CHUYỆN CHÚNG MÌNH"
        title="Cùng kể, cùng học hỏi."
        description="Những trải nghiệm giúp bạn bớt bỡ ngỡ khi chiếc xe có chuyện. Mỗi chia sẻ là một góc nhìn để tham khảo."
        action={
          <Link href="/community/new" className="button">
            <PencilLine size={15} />
            Chia sẻ trải nghiệm
          </Link>
        }
      />
      <div className="community-banner">
        <HeartHandshake size={35} strokeWidth={1.5} />
        <div>
          <h2>Một câu chuyện nhỏ, thêm nhiều người an tâm.</h2>
          <p>
            Các câu chuyện mẫu được gắn nhãn demo; chia sẻ của bạn được lưu trên
            trình duyệt này.
          </p>
        </div>
      </div>
      <div className="filter-bar">
        <label className="search-field">
          <Search size={17} />
          <input
            aria-label="Tìm bài chia sẻ"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Tìm câu chuyện, loại xe, cách xử lý…"
          />
        </label>
        <select
          aria-label="Loại xe"
          value={vehicle}
          onChange={(event) => {
            setVehicle(event.target.value);
            setPage(1);
          }}
        >
          <option value="all">Tất cả loại xe</option>
          <option>Xe số</option>
          <option>Xe tay ga</option>
          <option>Xe côn tay</option>
        </select>
        <select
          aria-label="Khoảng chi phí"
          value={cost}
          onChange={(event) => {
            setCost(event.target.value);
            setPage(1);
          }}
        >
          <option value="all">Mọi mức chi phí</option>
          <option value="low">Dưới 100.000đ</option>
          <option value="middle">100.000 – 300.000đ</option>
          <option value="high">Trên 300.000đ</option>
          <option value="unknown">Chưa có chi phí</option>
        </select>
        <select
          aria-label="Lọc triệu chứng cộng đồng"
          value={symptomId}
          onChange={(event) => {
            setSymptomId(event.target.value);
            setPage(1);
          }}
        >
          <option value="all">Tất cả triệu chứng</option>
          {symptoms
            .filter(
              (symptom) =>
                category === "all" || symptom.categoryId === category,
            )
            .map((symptom) => (
              <option key={symptom.id} value={symptom.id}>
                {symptom.title}
              </option>
            ))}
        </select>
      </div>
      <div className="chips" aria-label="Nhóm sự cố">
        <button
          className={`chip ${category === "all" ? "selected" : ""}`}
          aria-pressed={category === "all"}
          onClick={() => {
            setCategory("all");
            setSymptomId("all");
            setPage(1);
          }}
        >
          Tất cả
        </button>
        {categories.map((item) => (
          <button
            key={item.id}
            className={`chip ${category === item.id ? "selected" : ""}`}
            aria-pressed={category === item.id}
            onClick={() => {
              setCategory(item.id);
              setSymptomId("all");
              setPage(1);
            }}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="results-meta">
        <span>
          <strong>{filtered.length}</strong> câu chuyện được tìm thấy
        </span>
        <div className="row">
          <button className="text-link" onClick={reset}>
            Xóa bộ lọc
          </button>
          <select
            className="field-input"
            aria-label="Sắp xếp bài viết"
            value={sort}
            style={{
              fontSize: 10,
              minHeight: 32,
              padding: "5px 9px",
              width: "auto",
            }}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
          >
            <option value="newest">Mới nhất</option>
            <option value="helpful">Hữu ích nhất</option>
            <option value="relevance">Liên quan nhất</option>
          </select>
        </div>
      </div>
      <div className="content-layout">
        <section>
          {filtered.length ? (
            <>
              <div className="post-grid">
                {filtered.slice((current - 1) * 6, current * 6).map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
              <Pagination page={current} total={total} onChange={setPage} />
            </>
          ) : (
            <EmptyState
              action={
                <button className="button button-secondary" onClick={reset}>
                  Xem lại tất cả câu chuyện
                </button>
              }
            />
          )}
        </section>
        <aside className="detail-side">
          <div className="home-tip">
            <ShieldCheck size={25} style={{ color: "#9baf80" }} />
            <h3>
              Cùng xây một góc
              <br />
              chia sẻ đáng tin.
            </h3>
            <p>
              Kể đúng trải nghiệm của mình. Phân biệt điều đã được kiểm tra với
              điều bạn đang phỏng đoán.
            </p>
            <p style={{ marginTop: 10 }}>
              Không quảng cáo, không khẳng định chẩn đoán và không hướng dẫn
              thao tác nguy hiểm.
            </p>
          </div>
          <div className="card side-card">
            <h3>Từ câu chuyện đến kiến thức</h3>
            <p>
              Bạn có thể mở triệu chứng liên quan trong mỗi bài để tìm hiểu
              nguyên nhân, các bước quan sát và câu hỏi dành cho thợ.
            </p>
            <Link
              href="/knowledge"
              className="text-link"
              style={{ marginTop: 15 }}
            >
              Mở thư viện kiến thức →
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}

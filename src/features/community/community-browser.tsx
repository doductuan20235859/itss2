"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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

type CommunityFilters = {
  q: string;
  category: string;
  vehicle: string;
  symptom: string;
  cost: string;
  sort: string;
  page: number;
};

const DEFAULT_COMMUNITY_FILTERS: CommunityFilters = {
  q: "",
  category: "all",
  vehicle: "all",
  symptom: "all",
  cost: "all",
  sort: "newest",
  page: 1,
};

function parseCommunityFilters(
  params: Pick<URLSearchParams, "get">,
): CommunityFilters {
  const parsedPage = Number(params.get("page") ?? "1");
  return {
    q: params.get("q") ?? "",
    category: params.get("category") ?? "all",
    vehicle: params.get("vehicle") ?? "all",
    symptom: params.get("symptom") ?? "all",
    cost: params.get("cost") ?? "all",
    sort: params.get("sort") ?? "newest",
    page:
      Number.isFinite(parsedPage) && parsedPage > 0
        ? Math.floor(parsedPage)
        : 1,
  };
}

function serializeCommunityFilters(filters: CommunityFilters): string {
  const next = new URLSearchParams();
  const trimmedQ = filters.q.trim();
  if (trimmedQ) next.set("q", trimmedQ);
  if (filters.category !== "all") next.set("category", filters.category);
  if (filters.vehicle !== "all") next.set("vehicle", filters.vehicle);
  if (filters.symptom !== "all") next.set("symptom", filters.symptom);
  if (filters.cost !== "all") next.set("cost", filters.cost);
  if (filters.sort !== "newest") next.set("sort", filters.sort);
  if (filters.page > 1) next.set("page", String(filters.page));
  return next.toString();
}

export function CommunityBrowser() {
  const { state } = useDemo();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const canonicalUrlQs = serializeCommunityFilters(parseCommunityFilters(params));
  const [filters, setFilters] = useState<CommunityFilters>(() =>
    parseCommunityFilters(params),
  );
  const [lastUrlQs, setLastUrlQs] = useState(canonicalUrlQs);
  const [pendingUrlQs, setPendingUrlQs] = useState<string | null>(null);
  const filtersRef = useRef(filters);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingClearRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (pendingClearRef.current) clearTimeout(pendingClearRef.current);
    },
    [],
  );

  if (canonicalUrlQs !== lastUrlQs) {
    setLastUrlQs(canonicalUrlQs);
    if (pendingUrlQs === null) {
      setFilters(parseCommunityFilters(params));
    } else if (canonicalUrlQs === pendingUrlQs) {
      setPendingUrlQs(null);
    }
  }

  function commitFilters(next: CommunityFilters, syncUrl = true) {
    filtersRef.current = next;
    setFilters(next);
    if (!syncUrl) return;
    const nextQs = serializeCommunityFilters(next);
    if (pendingUrlQs !== null || nextQs !== canonicalUrlQs) {
      setPendingUrlQs(nextQs);
      if (pendingClearRef.current) clearTimeout(pendingClearRef.current);
      pendingClearRef.current = setTimeout(() => {
        setPendingUrlQs(null);
      }, 600);
    }
    router.replace(nextQs ? `${pathname}?${nextQs}` : pathname, {
      scroll: false,
    });
  }

  function applyPatch(patch: Partial<CommunityFilters>) {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    commitFilters({ ...filtersRef.current, ...patch }, true);
  }

  function reset() {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    commitFilters(DEFAULT_COMMUNITY_FILTERS, true);
  }

  const {
    q,
    category,
    vehicle,
    symptom: symptomId,
    cost,
    sort,
    page,
  } = filters;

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
          q,
        ),
    )
    .sort((a, b) =>
      sort === "helpful"
        ? b.helpful +
          state.helpful.filter((key) => key.endsWith(`:${b.id}`)).length -
          (a.helpful +
            state.helpful.filter((key) => key.endsWith(`:${a.id}`)).length)
        : sort === "relevance" && q.trim()
          ? Number(normalize(b.title).includes(normalize(q))) -
              Number(normalize(a.title).includes(normalize(q))) ||
            b.createdAt.localeCompare(a.createdAt)
          : b.createdAt.localeCompare(a.createdAt),
    );
  const total = Math.max(1, Math.ceil(filtered.length / 6));
  const current = Math.min(page, total);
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
            value={q}
            onChange={(event) => {
              const nextValue = event.target.value;
              commitFilters(
                { ...filtersRef.current, q: nextValue, page: 1 },
                false,
              );
              if (debounceRef.current) clearTimeout(debounceRef.current);
              debounceRef.current = setTimeout(() => {
                debounceRef.current = null;
                commitFilters(filtersRef.current, true);
              }, 200);
            }}
            placeholder="Tìm câu chuyện, loại xe, cách xử lý…"
          />
        </label>
        <select
          aria-label="Loại xe"
          value={vehicle}
          onChange={(event) =>
            applyPatch({ vehicle: event.target.value, page: 1 })
          }
        >
          <option value="all">Tất cả loại xe</option>
          <option>Xe số</option>
          <option>Xe tay ga</option>
          <option>Xe côn tay</option>
        </select>
        <select
          aria-label="Khoảng chi phí"
          value={cost}
          onChange={(event) =>
            applyPatch({ cost: event.target.value, page: 1 })
          }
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
          onChange={(event) =>
            applyPatch({ symptom: event.target.value, page: 1 })
          }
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
          onClick={() =>
            applyPatch({ category: "all", symptom: "all", page: 1 })
          }
        >
          Tất cả
        </button>
        {categories.map((item) => (
          <button
            key={item.id}
            className={`chip ${category === item.id ? "selected" : ""}`}
            aria-pressed={category === item.id}
            onClick={() =>
              applyPatch({ category: item.id, symptom: "all", page: 1 })
            }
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
            className="field-input sort-select"
            aria-label="Sắp xếp bài viết"
            value={sort}
            onChange={(event) =>
              applyPatch({ sort: event.target.value, page: 1 })
            }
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
              <Pagination
                page={current}
                total={total}
                onChange={(nextPage) => applyPatch({ page: nextPage })}
              />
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

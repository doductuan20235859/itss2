"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  HeartHandshake,
  Lightbulb,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  Avatar,
  CategoryIcon,
  SectionTitle,
  SeverityBadge,
} from "@/components/shared/common";
import { PostCard } from "@/components/shared/post-card";
import { categories, guides, symptoms } from "@/data/knowledge";
import { useDemo } from "@/features/demo/demo-provider";

export function HomePage() {
  const { user, state } = useDemo();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const popular = [
    symptoms[0],
    symptoms[3],
    symptoms[6],
    symptoms[12],
    symptoms[15],
    symptoms[9],
  ];
  function search(event: FormEvent) {
    event.preventDefault();
    router.push(`/symptoms?q=${encodeURIComponent(query.trim())}`);
  }
  return (
    <>
      <div className="home-welcome">
        <strong>
          Chào {user?.name ?? "bạn"}, hôm nay xe vẫn ổn chứ?{" "}
          <span aria-hidden="true">☀</span>
        </strong>
        <span>Một chút kiến thức cho những chuyến đi an tâm.</span>
      </div>
      <section className="home-hero" aria-label="Tra cứu kiến thức xe máy">
        <div className="hero-copy">
          <div className="hero-tag">
            <span />
            GÓC NHỎ DÀNH CHO SINH VIÊN ĐI XE MÁY
          </div>
          <h1>
            Hiểu xe hơn.
            <br />
            <em>An tâm</em> mỗi hành trình.
          </h1>
          <p>
            Xe có dấu hiệu lạ? Cùng tìm hiểu nguyên nhân,
            <br />
            kiểm tra an toàn và học từ trải nghiệm của nhau.
          </p>
          <form className="hero-search" onSubmit={search} role="search">
            <Search size={16} />
            <input
              aria-label="Xe của bạn đang gặp vấn đề gì?"
              placeholder="Xe của bạn đang gặp vấn đề gì?"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button type="submit">
              Tra cứu ngay{" "}
              <ArrowRight
                size={12}
                style={{ display: "inline", marginLeft: 4 }}
              />
            </button>
          </form>
          <div className="hero-trending">
            <span>Thường được tìm:</span>
            <Link href="/symptoms/kho-khoi-dong">Khó khởi động</Link>
            <Link href="/symptoms/phanh-keu">Phanh kêu</Link>
            <Link href="/symptoms/hao-xang">Hao xăng</Link>
          </div>
        </div>
        <div className="hero-art">
          <Image
            src="/illustrations/scooter.svg"
            alt="Minh họa chiếc xe máy màu cam, người bạn đồng hành mỗi ngày"
            width={540}
            height={350}
            priority
          />
          <div className="hero-art-label">
            <ShieldCheck size={16} />
            Hiểu một chút, an tâm hơn.
          </div>
          <span className="hero-art-caption">
            CHIẾC XE NHỎ · NHỮNG HÀNH TRÌNH LỚN
          </span>
        </div>
      </section>
      <div className="home-grid">
        <div className="home-main">
          <section>
            <SectionTitle
              title="Xe đang có dấu hiệu gì?"
              description="Bắt đầu từ những điều bạn quan sát được."
              href="/symptoms"
              linkText="Tất cả triệu chứng"
            />
            <div className="quick-grid">
              {popular.map((symptom) => (
                <Link
                  key={symptom.id}
                  href={`/symptoms/${symptom.slug}`}
                  className="quick-card"
                >
                  <CategoryIcon id={symptom.categoryId} size={18} />
                  <ArrowUpRight size={14} className="quick-arrow" />
                  <h3>{symptom.title}</h3>
                  <p>{symptom.summary}</p>
                  <SeverityBadge level={symptom.severity} />
                </Link>
              ))}
            </div>
          </section>
          <section>
            <SectionTitle
              title="Khám phá theo bộ phận"
              description="Không cần rành về xe, cứ bắt đầu từ đây."
              href="/knowledge"
              linkText="Mở thư viện"
            />
            <div className="home-categories">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/symptoms?category=${category.id}`}
                  className="home-category"
                >
                  <CategoryIcon id={category.id} size={18} />
                  <div>
                    <h3>{category.name}</h3>
                    <p>
                      {
                        symptoms.filter(
                          (symptom) => symptom.categoryId === category.id,
                        ).length
                      }{" "}
                      triệu chứng
                    </p>
                  </div>
                  <ChevronRight size={13} />
                </Link>
              ))}
            </div>
          </section>
          <div className="mini-stats">
            <div>
              <strong>{symptoms.length}</strong>
              <span>
                triệu chứng
                <br />
                thường gặp
              </span>
            </div>
            <div>
              <strong>
                {guides.reduce((sum, guide) => sum + guide.steps.length, 0)}
              </strong>
              <span>
                bước quan sát
                <br />
                an toàn
              </span>
            </div>
            <div>
              <strong>
                {
                  state.posts.filter((post) => post.status === "published")
                    .length
                }
              </strong>
              <span>
                câu chuyện
                <br />
                được chia sẻ
              </span>
            </div>
          </div>
          <section>
            <SectionTitle
              title="Chuyện xe, chuyện chúng mình"
              description="Một trải nghiệm được kể, thêm một điều được học."
              href="/community"
              linkText="Đến cộng đồng"
            />
            <div className="post-feed home-posts">
              {state.posts
                .filter((post) => post.status === "published")
                .slice(0, 2)
                .map((post) => (
                  <PostCard post={post} key={post.id} />
                ))}
            </div>
          </section>
        </div>
        <aside className="home-rail">
          <div className="home-tip">
            <div className="eyebrow">
              <Lightbulb size={14} />
              MẸO NHỎ, HỮU ÍCH LỚN
            </div>
            <h3>
              Trước khi ra đường,
              <br />
              dành 2 phút cho chiếc xe.
            </h3>
            <p>
              Nhìn lốp, quan sát đèn và ghi nhận những thay đổi. Một thói quen
              nhỏ giúp bạn chủ động hơn trên mỗi hành trình.
            </p>
            <Link href={`/guides/${guides[12].slug}`}>
              Xem hướng dẫn quan sát <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card side-card">
            <SectionTitle title="Đọc một chút hôm nay" />
            <div className="side-list">
              {[symptoms[6], symptoms[0], symptoms[16]].map(
                (symptom, index) => (
                  <Link href={`/symptoms/${symptom.slug}`} key={symptom.id}>
                    <span className="number-dot">0{index + 1}</span>
                    <span>{symptom.title}</span>
                    <ChevronRight size={13} />
                  </Link>
                ),
              )}
            </div>
          </div>
          <div className="community-callout">
            <div className="avatar-stack">
              {state.users.slice(0, 4).map((member) => (
                <Avatar key={member.id} user={member} small />
              ))}
              <span>Cùng nhau chia sẻ</span>
            </div>
            <h3>Bạn từng có một chuyện xe?</h3>
            <p>
              Một lần xe không nổ, một bài học nhớ lâu. Kể lại để người đi sau
              bớt bỡ ngỡ nhé.
            </p>
            <Link href="/community/new" className="button button-secondary">
              <HeartHandshake size={14} />
              Chia sẻ trải nghiệm <ArrowUpRight size={13} />
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}

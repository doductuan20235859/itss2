"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BookOpenCheck,
  Check,
  ChevronRight,
  Clock3,
  Clipboard,
  NotebookPen,
  ShieldCheck,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Breadcrumb,
  CategoryIcon,
  EmptyState,
  SafetyNotice,
  SaveButton,
  SeverityBadge,
} from "@/components/shared/common";
import { PostCard } from "@/components/shared/post-card";
import {
  causes,
  getCategory,
  guides,
  questions,
  readingSource,
  repairs,
  symptoms,
} from "@/data/knowledge";
import { useDemo } from "@/features/demo/demo-provider";
import { costRange, displayDate } from "@/lib/format";
import type { InspectionGuide, Symptom } from "@/types/domain";
import { AskAssistant } from "@/features/chat/ask-assistant";

export function GuideLink({ guide }: { guide: InspectionGuide }) {
  return (
    <Link className="guide-link" href={`/guides/${guide.slug}`}>
      <BookOpenCheck size={23} />
      <div>
        <h3>{guide.title}</h3>
        <p>
          {guide.steps.length} bước quan sát · {guide.minutes} phút · Không tháo
          lắp
        </p>
      </div>
      <ChevronRight size={16} />
    </Link>
  );
}

export function SymptomDetail({ symptom }: { symptom: Symptom }) {
  const { state, notify } = useDemo();
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const relatedGuides = guides.filter((guide) =>
    symptom.guideIds.includes(guide.id),
  );
  const relatedPosts = state.posts.filter(
    (post) =>
      post.status === "published" && post.symptomIds.includes(symptom.id),
  );
  const relatedQuestions = questions.filter((question) =>
    symptom.questionIds.includes(question.id),
  );
  async function copyQuestions() {
    try {
      const text = relatedQuestions
        .filter((question) => selectedQuestions.includes(question.id))
        .map((question) => `• ${question.question}`)
        .join("\n");
      await navigator.clipboard.writeText(text);
      notify("Đã sao chép những câu hỏi bạn chọn.");
    } catch {
      notify(
        "Chưa sao chép được. Bạn có thể chọn và sao chép văn bản trực tiếp.",
        true,
      );
    }
  }
  return (
    <>
      <Breadcrumb
        items={[
          { label: "Thư viện", href: "/knowledge" },
          { label: "Triệu chứng", href: "/symptoms" },
          { label: symptom.title },
        ]}
      />
      <div className="card detail-hero">
        <CategoryIcon id={symptom.categoryId} size={29} />
        <div>
          <span className="pill orange">
            {getCategory(symptom.categoryId).name}
          </span>
          <h1>{symptom.title}</h1>
          <p>{symptom.summary}</p>
          <div className="detail-meta">
            <SeverityBadge level={symptom.severity} />
            <span>Cập nhật {displayDate(symptom.updatedAt)}</span>
            <span>Thông tin tham khảo</span>
          </div>
        </div>
        <div className="heading-action">
          <SaveButton type="symptom" id={symptom.id} />
        </div>
      </div>
      <div className="content-layout">
        <div className="stack">
          <SafetyNotice danger={symptom.severity === "danger"}>
            {symptom.severity === "danger"
              ? "Dừng sử dụng xe khi xuất hiện dấu hiệu này. Ưu tiên vị trí an toàn, không chạy thử hay tự tháo lắp để xác định lỗi."
              : undefined}
          </SafetyNotice>
          <Tabs defaultValue="overview">
            <TabsList className="detail-tabs" aria-label="Nội dung triệu chứng">
              {[
                ["overview", "Tổng quan"],
                ["causes", "Nguyên nhân"],
                ["guides", "Kiểm tra an toàn"],
                ["questions", "Hỏi gì với thợ?"],
                ["repairs", "Phương án & chi phí"],
                ["community", "Kinh nghiệm"],
              ].map(([value, label]) => (
                <TabsTrigger
                  value={value}
                  key={value}
                  onClick={(event) => {
                    const list = event.currentTarget.parentElement;
                    if (!list) return;
                    const left = Math.max(
                      0,
                      event.currentTarget.offsetLeft -
                        (list.clientWidth - event.currentTarget.clientWidth) / 2,
                    );
                    list.scrollTo({ left, behavior: "smooth" });
                  }}
                >
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value="overview">
              <div className="stack">
                <section className="card article-card">
                  <h2>Nhận biết dấu hiệu</h2>
                  <p>{symptom.description}</p>
                  <ul className="sign-list">
                    {symptom.signs.map((sign) => (
                      <li key={sign}>
                        <Check size={16} />
                        {sign}
                      </li>
                    ))}
                  </ul>
                </section>
                <section>
                  <h2 style={{ fontSize: 17, marginBottom: 15 }}>
                    Bắt đầu bằng quan sát an toàn
                  </h2>
                  <div className="stack" style={{ gap: 12 }}>
                    {relatedGuides.map((guide) => (
                      <GuideLink guide={guide} key={guide.id} />
                    ))}
                  </div>
                </section>
              </div>
            </TabsContent>
            <TabsContent value="causes">
              <section className="card article-card">
                <h2>Những nguyên nhân có thể liên quan</h2>
                <p style={{ marginBottom: 20 }}>
                  Một dấu hiệu có thể xuất phát từ nhiều nguyên nhân. Chỉ kiểm
                  tra thực tế mới xác định được vấn đề.
                </p>
                {causes
                  .filter((cause) => symptom.causeIds.includes(cause.id))
                  .map((cause, index) => (
                    <div className="cause-item" key={cause.id}>
                      <h3>
                        <span className="number-dot">0{index + 1}</span>
                        {cause.name}
                      </h3>
                      <p>{cause.description}</p>
                      <div className="cause-sign">
                        Dấu hiệu có thể đi kèm: {cause.sign}
                      </div>
                    </div>
                  ))}
              </section>
            </TabsContent>
            <TabsContent value="guides">
              <div className="stack">
                <div>
                  <h2 style={{ fontSize: 18 }}>
                    Bạn có thể quan sát những gì?
                  </h2>
                  <p className="text-small muted" style={{ marginTop: 8 }}>
                    Đọc giới hạn an toàn trước khi bắt đầu. Những thao tác
                    chuyên môn không nằm trong hướng dẫn này.
                  </p>
                </div>
                {relatedGuides.map((guide) => (
                  <GuideLink guide={guide} key={guide.id} />
                ))}
                <SafetyNotice danger>
                  Không tháo bộ phận, câu điện, mở hệ thống đang nóng hoặc chạy
                  thử trong tình trạng có nguy cơ mất an toàn.
                </SafetyNotice>
              </div>
            </TabsContent>
            <TabsContent value="questions">
              <div className="stack">
                <div>
                  <h2 style={{ fontSize: 18 }}>Mang theo những câu hỏi đúng</h2>
                  <p className="text-small muted" style={{ marginTop: 8 }}>
                    Đánh dấu các câu bạn muốn hỏi, sau đó sao chép vào ghi chú
                    của mình.
                  </p>
                </div>
                <div className="stack" style={{ gap: 12 }}>
                  {relatedQuestions.map((question) => (
                    <label className="question-card" key={question.id}>
                      <input
                        type="checkbox"
                        checked={selectedQuestions.includes(question.id)}
                        onChange={(event) =>
                          setSelectedQuestions((current) =>
                            event.target.checked
                              ? [...current, question.id]
                              : current.filter((id) => id !== question.id),
                          )
                        }
                      />
                      <div>
                        <h3>{question.question}</h3>
                        <p>{question.why}</p>
                      </div>
                    </label>
                  ))}
                </div>
                <button
                  className="button button-secondary"
                  style={{ alignSelf: "flex-start" }}
                  disabled={!selectedQuestions.length}
                  onClick={copyQuestions}
                >
                  <Clipboard size={15} />
                  Sao chép {selectedQuestions.length || ""} câu hỏi đã chọn
                </button>
              </div>
            </TabsContent>
            <TabsContent value="repairs">
              <div className="stack">
                <p className="cost-disclaimer" role="note">
                  <strong>Lưu ý bảng giá mẫu:</strong> Toàn bộ giá dưới đây là
                  dữ liệu minh họa chưa xác minh, dùng để trải nghiệm bảng so
                  sánh. Không phải báo giá hay khẳng định về giá thị trường.
                </p>
                <div className="card article-card">
                  <h2>So sánh phương án tham khảo</h2>
                  <div className="cost-table-wrap">
                    <table className="cost-table" role="table">
                      <thead role="rowgroup">
                        <tr role="row">
                          <th role="columnheader">Phương án</th>
                          <th role="columnheader">Linh kiện (VND)</th>
                          <th role="columnheader">Công (VND)</th>
                          <th role="columnheader">Tổng minh họa</th>
                        </tr>
                      </thead>
                      <tbody role="rowgroup">
                        {repairs
                          .filter((repair) =>
                            symptom.repairIds.includes(repair.id),
                          )
                          .map((repair) => (
                            <tr key={repair.id} role="row">
                              <td role="cell" data-label="Phương án">
                                <strong>{repair.name}</strong>
                                <p>
                                  <span className="pill">{repair.type}</span>
                                </p>
                                <p>{repair.reason}</p>
                                <p>
                                  Ưu điểm: {repair.advantage}
                                  <br />
                                  Hạn chế: {repair.limitation}
                                </p>
                              </td>
                              <td role="cell" data-label="Linh kiện (VND)">
                                {costRange(repair.partsCost)}
                                <p>{repair.part}</p>
                              </td>
                              <td role="cell" data-label="Tiền công (VND)">
                                {costRange(repair.laborCost)}
                              </td>
                              <td role="cell" data-label="Tổng minh họa">
                                {costRange([
                                  repair.partsCost[0] + repair.laborCost[0],
                                  repair.partsCost[1] + repair.laborCost[1],
                                ])}
                                <p>
                                  Chưa xác minh
                                  <br />
                                  Ngày tạo mẫu: {displayDate(repair.updatedAt)}
                                </p>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="community">
              <div className="stack">
                <div>
                  <h2 style={{ fontSize: 18 }}>
                    Chuyện từ những người cùng gặp dấu hiệu
                  </h2>
                  <p className="text-small muted" style={{ marginTop: 8 }}>
                    Trải nghiệm cá nhân giúp tham khảo, không xác nhận xe của
                    bạn gặp cùng nguyên nhân.
                  </p>
                </div>
                {relatedPosts.length ? (
                  relatedPosts.map((post) => (
                    <PostCard post={post} key={post.id} />
                  ))
                ) : (
                  <EmptyState
                    title="Chưa có câu chuyện liên quan"
                    description="Bạn có thể là người đầu tiên chia sẻ trải nghiệm với dấu hiệu này."
                    action={
                      <Link href="/community/new" className="button">
                        Chia sẻ trải nghiệm
                      </Link>
                    }
                  />
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
        <aside className="detail-side">
          <AskAssistant context={{kind:"symptom",id:symptom.id}} />
          <div className="card side-card">
            <h3>Ghi lại để không quên</h3>
            <p>
              Mô tả triệu chứng, thời điểm và hoàn cảnh xuất hiện để trao đổi rõ
              hơn khi kiểm tra.
            </p>
            <Link
              className="button button-secondary"
              style={{ width: "100%", marginTop: 17 }}
              href={`/incidents?symptom=${symptom.id}`}
            >
              <NotebookPen size={14} />
              Ghi nhận sự cố
            </Link>
          </div>
          <div className="home-tip">
            <ShieldCheck size={24} style={{ color: "#9eb185" }} />
            <h3>
              Kiến thức giúp bạn
              <br />
              chủ động hơn.
            </h3>
            <p>
              Tham khảo sách của đúng dòng xe trước khi thực hiện bất kỳ thao
              tác kiểm tra nào.
            </p>
            <a href={readingSource} target="_blank" rel="noreferrer">
              Đọc hướng dẫn nhà sản xuất <ArrowRight size={13} />
            </a>
          </div>
          <div className="card side-card">
            <h3>Có thể bạn cũng quan tâm</h3>
            <div className="side-list">
              {symptoms
                .filter(
                  (item) =>
                    item.categoryId === symptom.categoryId &&
                    item.id !== symptom.id,
                )
                .slice(0, 3)
                .map((item) => (
                  <Link key={item.id} href={`/symptoms/${item.slug}`}>
                    <CategoryIcon id={item.categoryId} size={15} />
                    <span>{item.title}</span>
                    <ChevronRight size={13} />
                  </Link>
                ))}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}

export function GuideDetail({ guide }: { guide: InspectionGuide }) {
  const [checked, setChecked] = useState<number[]>([]);
  const relatedSymptoms = symptoms.filter((symptom) =>
    symptom.guideIds.includes(guide.id),
  );
  return (
    <>
      <Breadcrumb
        items={[
          { label: "Thư viện", href: "/knowledge" },
          { label: "Hướng dẫn kiểm tra" },
        ]}
      />
      <div className="card detail-hero">
        <CategoryIcon id={guide.categoryId} size={28} />
        <div>
          <span className="pill">QUAN SÁT AN TOÀN</span>
          <h1>{guide.title}</h1>
          <p>
            Quan sát bên ngoài, ghi nhận rõ ràng. Không thực hiện thao tác sửa
            chữa.
          </p>
          <div className="detail-meta">
            <span>
              <Clock3 size={12} style={{ display: "inline", marginRight: 5 }} />
              Khoảng {guide.minutes} phút
            </span>
            <span>{guide.steps.length} bước</span>
          </div>
        </div>
        <div className="heading-action">
          <SaveButton type="guide" id={guide.id} />
        </div>
      </div>
      <div className="content-layout">
        <div className="stack">
          <SafetyNotice danger>
            {guide.stopWhen} Dừng kiểm tra, ngừng sử dụng xe và nhờ người có
            chuyên môn hỗ trợ.
          </SafetyNotice>
          <div className="card article-card">
            <h2>Trước khi bắt đầu</h2>
            <p>
              Đỗ xe vững ở nơi an toàn, thông thoáng. Tắt động cơ và chờ nguội
              trước khi quan sát. Không chạm bộ phận nóng, dây điện hay chi tiết
              chuyển động.
            </p>
            <div
              className="row between"
              style={{
                fontSize: 13,
                color: "#4a5944",
                fontWeight: 500,
                marginTop: 20,
              }}
            >
              <span>Tiến độ quan sát</span>
              <span>
                {checked.length}/{guide.steps.length} bước
              </span>
            </div>
            <div className="progress-track">
              <span
                style={{
                  width: `${(checked.length / guide.steps.length) * 100}%`,
                }}
              />
            </div>
          </div>
          <div className="checklist">
            {guide.steps.map((step, index) => (
              <label key={index}>
                <input
                  type="checkbox"
                  checked={checked.includes(index)}
                  onChange={(event) =>
                    setChecked((current) =>
                      event.target.checked
                        ? [...current, index]
                        : current.filter((item) => item !== index),
                    )
                  }
                />
                <div>
                  <strong>
                    {index + 1}. {step.title}
                  </strong>
                  <p>{step.detail}</p>
                </div>
              </label>
            ))}
          </div>
          {checked.length === guide.steps.length && (
            <div role="status" className="notice">
              <Check size={20} />
              <div>
                <strong>Bạn đã xem hết các bước quan sát.</strong>
                <p>
                  Hoàn thành checklist không có nghĩa xe đã an toàn hoặc nguyên
                  nhân đã được xác định. Ghi lại điều bạn thấy để trao đổi khi
                  kiểm tra.
                </p>
              </div>
            </div>
          )}
          <div className="card article-card">
            <h2>Bước tiếp theo</h2>
            <p>
              Từ những gì đã quan sát, mở tình huống liên quan để xem câu hỏi
              dành cho thợ và so sánh phương án tham khảo.
            </p>
            <div className="side-list" style={{ marginTop: 17 }}>
              {relatedSymptoms.map((symptom) => (
                <Link href={`/symptoms/${symptom.slug}`} key={symptom.id}>
                  <CategoryIcon id={symptom.categoryId} size={16} />
                  <span>{symptom.title}</span>
                  <ArrowRight size={15} />
                </Link>
              ))}
            </div>
          </div>
        </div>
        <aside className="detail-side">
          <div className="card side-card">
            <h3>Ghi nhớ giới hạn</h3>
            <p>
              Không tháo máy, chạm phần nóng, mở nắp hệ thống làm mát hoặc chạy
              thử trong tình trạng phanh, lốp hay nhiên liệu có vấn đề.
            </p>
          </div>
          <div className="home-tip">
            <h3>Đọc đúng sách của xe bạn</h3>
            <p>Thông số và cách kiểm tra có thể khác nhau giữa từng mẫu xe.</p>
            <a href={readingSource} target="_blank" rel="noreferrer">
              Hướng dẫn sử dụng Honda <ArrowRight size={14} />
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}

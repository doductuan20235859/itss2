"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  ChevronRight,
  Clock3,
  NotebookPen,
  PencilLine,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Breadcrumb,
  CategoryIcon,
  EmptyState,
  FieldError,
  PageHeading,
  RequireUser,
  SafetyNotice,
  SeverityBadge,
} from "@/components/shared/common";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ImageUpload } from "@/components/shared/image-upload";
import { getSymptom, symptoms } from "@/data/knowledge";
import { useDemo } from "@/features/demo/demo-provider";
import { displayDate, makeId, matches } from "@/lib/format";
import { incidentSchema, type IncidentFormValues } from "@/lib/validation";
import type { Incident } from "@/types/domain";

const bangkokNow = () =>
  new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 16);
const incidentDate = (value: string) =>
  displayDate(/Z$|[+-]\d\d:\d\d$/.test(value) ? value : `${value}+07:00`);
function readInitialIncidentDraft(
  params: URLSearchParams,
): Partial<IncidentFormValues> | undefined {
  if (typeof window === "undefined" || params.get("from") !== "assistant")
    return undefined;
  try {
    const raw = sessionStorage.getItem("xeoi.chat.incident");
    if (!raw) return undefined;
    const value = JSON.parse(raw);
    const draft = incidentSchema.partial().safeParse({
      title: value.title,
      description: value.description,
      circumstance: value.circumstance,
      note: value.note,
      ...(value.symptomId && getSymptom(value.symptomId)
        ? { symptomIds: [value.symptomId] }
        : {}),
    });
    return draft.success ? draft.data : undefined;
  } catch {
    /* An invalid or unavailable transfer leaves the normal form usable. */
    return undefined;
  }
}

export function IncidentsPage() {
  const params = useSearchParams();
  const queryKey = params.toString();
  return (
    <RequireUser>
      <IncidentList key={queryKey} queryKey={queryKey} />
    </RequireUser>
  );
}
function IncidentList({ queryKey }: { queryKey: string }) {
  const { user, state, setState, notify } = useDemo();
  const [chatDraft] = useState<Partial<IncidentFormValues> | undefined>(() =>
    readInitialIncidentDraft(new URLSearchParams(queryKey)),
  );
  const selectedSymptom = new URLSearchParams(queryKey).get("symptom");
  const [open, setOpen] = useState(() =>
    Boolean((selectedSymptom && getSymptom(selectedSymptom)) || chatDraft),
  );
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const incidents = state.incidents
    .filter((incident) => incident.userId === user!.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const filtered = incidents.filter(
    (incident) =>
      (status === "all" || incident.status === status) &&
      matches(`${incident.title} ${incident.description}`, query),
  );
  return (
    <>
      <Breadcrumb items={[{ label: "Sự cố của tôi" }]} />
      <PageHeading
        eyebrow="MỖI LẦN GHI LẠI, THÊM MỘT ĐIỀU HIỂU"
        title="Sổ tay chuyện xe của bạn"
        description="Ghi lại những dấu hiệu, hoàn cảnh xuất hiện và quá trình xử lý. Có một cuốn sổ nhỏ để lần sau bớt bỡ ngỡ."
        action={
          <button className="button" onClick={() => setOpen(true)}>
            <Plus size={16} />
            Ghi nhận sự cố
          </button>
        }
      />
      <div className="incident-summary">
        <div className="card">
          <strong>{incidents.length}</strong>
          <p>Sự cố đã ghi nhận</p>
        </div>
        <div className="card">
          <strong>
            {incidents.filter((incident) => incident.status === "open").length}
          </strong>
          <p>Đang theo dõi</p>
        </div>
        <div className="card">
          <strong>
            {
              incidents.filter((incident) => incident.status === "resolved")
                .length
            }
          </strong>
          <p>Đã xử lý</p>
        </div>
      </div>
      <div className="filter-bar">
        <label className="search-field">
          <Search size={17} />
          <input
            aria-label="Tìm sự cố của tôi"
            placeholder="Tìm trong sổ tay của bạn…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <select
          aria-label="Trạng thái sự cố"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="open">Đang theo dõi</option>
          <option value="resolved">Đã xử lý</option>
        </select>
      </div>
      <div className="incident-list">
        {filtered.map((incident) => (
          <article className="card incident-card" key={incident.id}>
            <CategoryIcon
              id={getSymptom(incident.symptomIds[0])?.categoryId ?? "engine"}
              size={20}
            />
            <div className="incident-body">
              <span className={`status-label ${incident.status}`}>
                {incident.status === "open" ? "Đang theo dõi" : "Đã xử lý"}
              </span>
              <h3>
                <Link href={`/incidents/${incident.id}`}>{incident.title}</Link>
              </h3>
              <p>{incident.description}</p>
              <div className="incident-meta">
                <span>
                  <Clock3
                    size={11}
                    style={{ display: "inline", marginRight: 4 }}
                  />
                  {incidentDate(incident.occurredAt)}
                </span>
                <span>{incident.symptomIds.length} triệu chứng</span>
                <Link className="text-link" href={`/incidents/${incident.id}`}>
                  Mở ghi chép
                  <ChevronRight size={12} />
                </Link>
              </div>
            </div>
            <button
              className="icon-button"
              aria-label={`Xóa sự cố ${incident.title}`}
              onClick={() => setDeleteId(incident.id)}
            >
              <Trash2 size={16} />
            </button>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <EmptyState
          title={
            incidents.length
              ? "Chưa tìm thấy ghi chép phù hợp"
              : "Một cuốn sổ mới, chờ câu chuyện của bạn"
          }
          description={
            incidents.length
              ? "Thử thay đổi từ khóa hoặc bộ lọc trạng thái."
              : "Ghi lại dấu hiệu bất thường để theo dõi và tra cứu các kiến thức liên quan."
          }
          action={
            <button className="button" onClick={() => setOpen(true)}>
              <NotebookPen size={15} />
              Ghi nhận sự cố đầu tiên
            </button>
          }
        />
      )}
      <div style={{ marginTop: 25 }}>
        <SafetyNotice />
      </div>
      <IncidentDialog
        open={open}
        onOpenChange={setOpen}
        selectedSymptom={selectedSymptom ?? undefined}
        draft={chatDraft}
      />
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(value) => {
          if (!value) setDeleteId(null);
        }}
        title="Xóa ghi chép sự cố?"
        description="Ghi chép sẽ được xóa khỏi sổ tay trên trình duyệt này. Nội dung thư viện và cộng đồng không bị ảnh hưởng."
        confirmLabel="Xóa ghi chép"
        destructive
        onConfirm={() => {
          setState((current) => ({
            ...current,
            incidents: current.incidents.filter(
              (incident) =>
                !(incident.id === deleteId && incident.userId === user!.id),
            ),
          }));
          notify("Đã xóa ghi chép sự cố.");
        }}
      />
    </>
  );
}
function IncidentDialog({
  open,
  onOpenChange,
  selectedSymptom,
  incident,
  draft,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedSymptom?: string;
  incident?: Incident;
  draft?: Partial<IncidentFormValues>;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="dialog-wide"
        style={{ maxHeight: "90vh", overflowY: "auto" }}
      >
        <DialogHeader>
          <DialogTitle>
            {incident ? "Chỉnh sửa ghi chép" : "Ghi lại một sự cố"}
          </DialogTitle>
          <DialogDescription>
            Ghi điều bạn quan sát được, không cần tự xác định nguyên nhân.
          </DialogDescription>
        </DialogHeader>
        {open && (
          <IncidentForm
            selectedSymptom={selectedSymptom}
            incident={incident}
            draft={draft}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
function IncidentForm({
  selectedSymptom,
  incident,
  draft,
  onDone,
}: {
  selectedSymptom?: string;
  incident?: Incident;
  draft?: Partial<IncidentFormValues>;
  onDone: () => void;
}) {
  const { user, setState, notify } = useDemo();
  const [image, setImage] = useState(incident?.image);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<IncidentFormValues>({
    resolver: zodResolver(incidentSchema),
    defaultValues: {
      title: incident?.title ?? draft?.title ?? "",
      description: incident?.description ?? draft?.description ?? "",
      circumstance: incident?.circumstance ?? draft?.circumstance ?? "",
      occurredAt: incident?.occurredAt ?? bangkokNow(),
      symptomIds:
        incident?.symptomIds ??
        draft?.symptomIds ??
        (selectedSymptom && getSymptom(selectedSymptom)
          ? [selectedSymptom]
          : []),
      note: incident?.note ?? draft?.note ?? "",
    },
  });
  function submit(values: IncidentFormValues) {
    if (!user || (incident && incident.userId !== user.id)) return;
    const record: Incident = {
      ...values,
      id: incident?.id ?? makeId("incident"),
      userId: user.id,
      createdAt: incident?.createdAt ?? new Date().toISOString(),
      status: incident?.status ?? "open",
      image,
    };
    setState((current) => ({
      ...current,
      incidents: incident
        ? current.incidents.map((item) =>
            item.id === incident.id ? record : item,
          )
        : [record, ...current.incidents],
    }));
    notify(
      incident
        ? "Đã cập nhật ghi chép."
        : "Đã ghi nhận sự cố trong sổ tay của bạn.",
    );
    if (draft) { try { sessionStorage.removeItem("xeoi.chat.incident"); } catch {} }
    onDone();
  }
  return (
    <form
      className="stack"
      style={{ gap: 17 }}
      onSubmit={handleSubmit(submit)}
      noValidate
    >
      <div className="form-field">
        <label htmlFor="incident-title">Tên sự cố *</label>
        <input
          id="incident-title"
          className="field-input"
          placeholder="Ví dụ: Xe khó đề trước giờ học sáng"
          {...register("title")}
          aria-invalid={!!errors.title}
        />
        <FieldError message={errors.title?.message} />
      </div>
      <div className="form-field">
        <label htmlFor="incident-time">Thời điểm xuất hiện *</label>
        <input
          id="incident-time"
          className="field-input"
          type="datetime-local"
          {...register("occurredAt")}
        />
        <FieldError message={errors.occurredAt?.message} />
      </div>
      <fieldset>
        <legend className="form-label" style={{ marginBottom: 10 }}>
          Triệu chứng bạn ghi nhận *
        </legend>
        <div className="checkbox-list">
          {symptoms.map((symptom) => (
            <label key={symptom.id} className="checkbox-option">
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
      <div className="form-field">
        <label htmlFor="incident-description">Mô tả tình trạng *</label>
        <textarea
          id="incident-description"
          className="field-input"
          placeholder="Tiếng động, trạng thái đèn hoặc điều khác thường bạn thấy…"
          {...register("description")}
        />
        <FieldError message={errors.description?.message} />
      </div>
      <div className="form-field">
        <label htmlFor="incident-circumstance">Hoàn cảnh xuất hiện *</label>
        <input
          id="incident-circumstance"
          className="field-input"
          placeholder="Lúc máy nguội, sau mưa, khi vừa khởi động…"
          {...register("circumstance")}
        />
        <FieldError message={errors.circumstance?.message} />
      </div>
      <div className="form-field">
        <label htmlFor="incident-note">Ghi chú thêm</label>
        <textarea
          id="incident-note"
          className="field-input"
          style={{ minHeight: 70 }}
          {...register("note")}
          placeholder="Những điều bạn muốn hỏi hoặc nhớ cho lần kiểm tra…"
        />
      </div>
      <ImageUpload value={image} onChange={setImage} />
      <div className="form-actions">
        <button
          type="button"
          className="button button-secondary"
          onClick={onDone}
        >
          Hủy
        </button>
        <button className="button" type="submit" disabled={isSubmitting}>
          <Check size={15} />
          Lưu ghi chép
        </button>
      </div>
    </form>
  );
}
export function IncidentDetailPage({ id }: { id: string }) {
  return (
    <RequireUser>
      <IncidentDetail id={id} />
    </RequireUser>
  );
}
function IncidentDetail({ id }: { id: string }) {
  const { user, state, setState, notify } = useDemo();
  const [edit, setEdit] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const router = useRouter();
  const incident = state.incidents.find(
    (item) => item.id === id && item.userId === user!.id,
  );
  if (!incident)
    return (
      <EmptyState
        title="Không tìm thấy ghi chép này"
        description="Ghi chép có thể đã xóa hoặc thuộc một tài khoản demo khác."
        action={
          <Link href="/incidents" className="button">
            Về sổ tay sự cố
          </Link>
        }
      />
    );
  return (
    <>
      <Breadcrumb
        items={[
          { label: "Sự cố của tôi", href: "/incidents" },
          { label: "Chi tiết ghi chép" },
        ]}
      />
      <PageHeading
        eyebrow="GHI CHÉP CÁ NHÂN"
        title={incident.title}
        description={`Xuất hiện ngày ${incidentDate(incident.occurredAt)}`}
        action={
          <button
            className="button button-secondary"
            onClick={() => setEdit(true)}
          >
            <PencilLine size={15} />
            Chỉnh sửa
          </button>
        }
      />
      <div className="content-layout">
        <div className="stack">
          <div className="card article-card">
            <span className={`status-label ${incident.status}`}>
              {incident.status === "open" ? "Đang theo dõi" : "Đã xử lý"}
            </span>
            <section className="article-section" style={{ marginTop: 22 }}>
              <h2>Tình trạng mình quan sát được</h2>
              <p>{incident.description}</p>
            </section>
            <section className="article-section">
              <h2>Hoàn cảnh xuất hiện</h2>
              <p>{incident.circumstance}</p>
            </section>
            {incident.note && (
              <section className="article-section">
                <h2>Ghi chú của mình</h2>
                <p>{incident.note}</p>
              </section>
            )}
            {incident.image && (
              <Image
                className="upload-preview"
                src={incident.image}
                alt="Hình ảnh trong ghi chép sự cố"
                width={720}
                height={230}
                unoptimized
              />
            )}
            <div
              className="form-actions"
              style={{ marginTop: 23, justifyContent: "space-between" }}
            >
              <button
                className="button button-secondary"
                onClick={() => {
                  setState((current) => ({
                    ...current,
                    incidents: current.incidents.map((item) =>
                      item.id === id && item.userId === user!.id
                        ? {
                            ...item,
                            status:
                              item.status === "open" ? "resolved" : "open",
                          }
                        : item,
                    ),
                  }));
                  notify(
                    incident.status === "open"
                      ? "Đã đánh dấu sự cố đã xử lý."
                      : "Đã chuyển lại trạng thái theo dõi.",
                  );
                }}
              >
                {incident.status === "open" ? (
                  <Check size={15} />
                ) : (
                  <Clock3 size={15} />
                )}
                {incident.status === "open"
                  ? "Đánh dấu đã xử lý"
                  : "Tiếp tục theo dõi"}
              </button>
              <button
                className="report-button"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 size={13} />
                Xóa ghi chép
              </button>
            </div>
          </div>
          <section>
            <h2 style={{ fontSize: 18, marginBottom: 16 }}>
              Tìm hiểu những triệu chứng đã ghi nhận
            </h2>
            <div className="stack" style={{ gap: 12 }}>
              {incident.symptomIds.map((symptomId) => {
                const symptom = getSymptom(symptomId);
                return symptom ? (
                  <Link
                    className="guide-link"
                    key={symptomId}
                    href={`/symptoms/${symptom.slug}`}
                  >
                    <CategoryIcon id={symptom.categoryId} size={18} />
                    <div>
                      <h3>{symptom.title}</h3>
                      <SeverityBadge level={symptom.severity} />
                    </div>
                    <ChevronRight size={16} />
                  </Link>
                ) : null;
              })}
            </div>
          </section>
        </div>
        <aside className="detail-side">
          <SafetyNotice />
          <div className="card side-card">
            <h3>Từ ghi chép đến câu chuyện</h3>
            <p>
              Sau khi hiểu rõ tình huống và cách xử lý, bạn có thể chia sẻ bài
              học với cộng đồng.
            </p>
            <Link
              href="/community/new"
              className="text-link"
              style={{ marginTop: 15 }}
            >
              Viết bài chia sẻ →
            </Link>
          </div>
        </aside>
      </div>
      <IncidentDialog incident={incident} open={edit} onOpenChange={setEdit} />
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Xóa ghi chép sự cố?"
        description="Ghi chép này sẽ được xóa khỏi trình duyệt và không thể khôi phục."
        confirmLabel="Xóa ghi chép"
        destructive
        onConfirm={() => {
          setState((current) => ({
            ...current,
            incidents: current.incidents.filter(
              (item) => !(item.id === id && item.userId === user!.id),
            ),
          }));
          notify("Đã xóa ghi chép.");
          router.push("/incidents");
        }}
      />
    </>
  );
}

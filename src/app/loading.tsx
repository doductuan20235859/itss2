export default function Loading() {
  return (
    <div className="stack" aria-label="Đang tải nội dung" role="status">
      <div className="skeleton-card" />
      <div className="symptom-grid">
        <div className="skeleton-card" />
        <div className="skeleton-card" />
        <div className="skeleton-card" />
      </div>
      <span className="sr-only">Đang tải nội dung…</span>
    </div>
  );
}

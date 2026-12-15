"use client";
import { RotateCcw } from "lucide-react";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="empty-state" role="alert">
      <span className="empty-icon">
        <RotateCcw size={30} />
      </span>
      <h3>Trang đang cần một chút thời gian.</h3>
      <p>
        Chưa tải được nội dung lúc này. Bạn có thể thử lại hoặc trở về trang
        chủ.
      </p>
      <button className="button" onClick={reset}>
        Thử lại
      </button>
    </div>
  );
}

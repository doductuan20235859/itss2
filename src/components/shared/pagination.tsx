"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
export function Pagination({
  page,
  total,
  onChange,
}: {
  page: number;
  total: number;
  onChange: (page: number) => void;
}) {
  if (total <= 1) return null;
  return (
    <nav className="pagination" aria-label="Phân trang">
      <button
        aria-label="Trang trước"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft size={14} style={{ margin: "auto" }} />
      </button>
      {Array.from({ length: total }, (_, index) => index + 1).map((number) => (
        <button
          key={number}
          aria-label={`Trang ${number}`}
          aria-current={number === page ? "page" : undefined}
          onClick={() => onChange(number)}
        >
          {number}
        </button>
      ))}
      <button
        aria-label="Trang sau"
        disabled={page === total}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight size={14} style={{ margin: "auto" }} />
      </button>
    </nav>
  );
}

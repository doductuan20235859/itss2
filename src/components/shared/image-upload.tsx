"use client";
import { ImagePlus, X } from "lucide-react";
import { useState } from "react";
import { FieldError } from "@/components/shared/common";

export function ImageUpload({
  value,
  onChange,
}: {
  value?: string;
  onChange: (value?: string) => void;
}) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function upload(file?: File) {
    if (!file) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Chọn ảnh JPG, PNG hoặc WebP.");
      return;
    }
    if (file.size > 1024 * 1024) {
      setError("Ảnh tối đa 1 MB để phù hợp dung lượng bản demo.");
      return;
    }
    setLoading(true);
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      onChange(data);
    } catch {
      setError("Không đọc được ảnh. Hãy chọn lại file.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div>
      <label className="upload-box">
        <ImagePlus size={21} />
        <span>
          {loading ? "Đang đọc ảnh…" : "Thêm ảnh minh họa"}
          <small className="form-help" style={{ display: "block" }}>
            JPG, PNG, WebP · tối đa 1 MB
          </small>
        </span>
        <input
          aria-label="Chọn ảnh minh họa"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={loading}
          onChange={(event) => {
            void upload(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </label>
      <FieldError message={error} />
      {value && (
        <div style={{ position: "relative" }}>
          <img
            className="upload-preview"
            src={value}
            alt="Ảnh minh họa đã chọn"
          />
          <button
            type="button"
            className="icon-button"
            style={{
              position: "absolute",
              top: 20,
              right: 8,
              background: "white",
            }}
            aria-label="Bỏ ảnh đã chọn"
            onClick={() => onChange(undefined)}
          >
            <X size={17} />
          </button>
        </div>
      )}
    </div>
  );
}

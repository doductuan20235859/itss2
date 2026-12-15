"use client";
import Image from "next/image";
import { ImagePlus, X } from "lucide-react";
import { useState } from "react";
import { FieldError } from "@/components/shared/common";

const MAX_DIMENSION = 960;

async function compressDataUrl(dataUrl: string): Promise<string> {
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = dataUrl;
    });
    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return dataUrl;
    ctx.drawImage(img, 0, 0, width, height);
    const compressed = canvas.toDataURL("image/webp", 0.78);
    return compressed.startsWith("data:image/") && compressed.length < dataUrl.length
      ? compressed
      : dataUrl;
  } catch {
    return dataUrl;
  }
}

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
      const finalData =
        file.size > 120 * 1024 ? await compressDataUrl(data) : data;
      onChange(finalData);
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
          <Image
            className="upload-preview"
            src={value}
            alt="Ảnh minh họa đã chọn"
            width={720}
            height={230}
            unoptimized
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

"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, ApiError } from "@/lib/api";

export function ImageUploader({
  value,
  onChange,
  label = "Image",
  aspect = "aspect-[4/3]",
}: {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  aspect?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be smaller than 2 MB");
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("read failed"));
        reader.readAsDataURL(file);
      });

      const response = await apiFetch<{ url: string }>("/api/media", {
        method: "POST",
        body: { dataUrl, filename: file.name },
      });
      onChange(response.data.url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <p className="field-label">{label}</p>
      <div className={`relative overflow-hidden rounded-xl border border-dashed border-ink/20 bg-cream ${aspect}`}>
        {value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-full w-full flex-col items-center justify-center gap-2 text-xs text-ink-muted transition hover:bg-cream-deep"
          >
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
            {uploading ? "Uploading…" : "Upload image (max 2 MB)"}
          </button>
        )}

        {value ? (
          <div className="absolute right-2 top-2 flex gap-1.5">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="rounded-full bg-cream/90 p-1.5 text-ink shadow-sm transition hover:bg-cream"
              aria-label="Replace image"
            >
              <ImagePlus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onChange("")}
              className="rounded-full bg-cream/90 p-1.5 text-clay-600 shadow-sm transition hover:bg-cream"
              aria-label="Remove image"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
      <p className="mt-1.5 text-[11px] text-ink-muted">
        Or paste an image URL below. Stored on our API and served over HTTPS.
      </p>
      <input
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder="https://…"
        aria-label="Image URL"
        className="field-input mt-1.5 text-xs"
      />
    </div>
  );
}

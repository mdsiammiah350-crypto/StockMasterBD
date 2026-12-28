import { useRef, useState } from "react";
import { Loader2, Upload, X } from "lucide-react";
import { api, extractErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext";
import { getSafeImageUrl } from "../utils/format";
function ImageUploader({ value, onChange, label = "Image" }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();
  const safePreview = getSafeImageUrl(value);
  const handleFile = async (file) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      showToast("Please select a JPEG, PNG, WebP, or GIF image.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Image must be 5 MB or smaller.", "error");
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const res = await api.post(
        "/upload",
        form,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      onChange(res.data.data.url);
      showToast("Image uploaded successfully.", "success");
    } catch (err) {
      showToast(extractErrorMessage(err, "Failed to upload image."), "error");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };
  return <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          {safePreview ? <>
              <img
    src={safePreview}
    alt={label}
    referrerPolicy="no-referrer"
    className="h-full w-full object-cover"
  />
              <button
    type="button"
    onClick={() => onChange("")}
    className="absolute top-1 right-1 rounded bg-white/90 p-0.5 text-slate-600 shadow-sm hover:text-red-600"
    aria-label="Remove image"
  >
                <X className="h-3.5 w-3.5" />
              </button>
            </> : <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
              No image
            </div>}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
    ref={inputRef}
    type="file"
    accept="image/jpeg,image/png,image/webp,image/gif"
    className="hidden"
    onChange={(e) => void handleFile(e.target.files?.[0])}
  />
            <button
    type="button"
    onClick={() => inputRef.current?.click()}
    disabled={uploading}
    className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
  >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploading ? "Uploading..." : "Upload file"}
            </button>
            <span className="text-xs text-slate-500">JPG, PNG, WebP or GIF up to 5 MB</span>
          </div>
          <input
    type="url"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder="Or paste an image URL (https://...)"
    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none"
  />
        </div>
      </div>
    </div>;
}
export {
  ImageUploader
};

"use client";

import React, { useRef, useState } from "react";
import { Upload, X, Loader2, FileText } from "lucide-react";

interface FileUploadProps {
  label?: string;
  value?: string | null;
  onChange: (url: string) => void;
  kind?: "image" | "document";
  accept?: string;
  helperText?: string;
  previewClassName?: string;
}

export function FileUpload({
  label,
  value,
  onChange,
  kind = "image",
  accept = "image/*",
  helperText,
  previewClassName = "h-24 w-24 object-cover rounded-lg",
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", kind);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Upload failed");
      } else {
        onChange(json.url);
      }
    } catch {
      setError("Network error during upload");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-slate-700">{label}</label>
      )}
      <div className="flex flex-wrap items-center gap-3">
        {value && kind === "image" && (
          <div className="relative group">
            <img
              src={value}
              alt={label || "Uploaded preview"}
              className={`${previewClassName} border border-slate-200 bg-slate-50`}
            />
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute -top-2 -right-2 rounded-full bg-slate-900 text-white p-1 shadow hover:bg-rose-600"
              title="Remove file"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}

        {value && kind === "document" && (
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
            <FileText className="h-4 w-4 text-indigo-600" />
            <a
              href={value}
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-indigo-600"
            >
              Uploaded file
            </a>
            <button
              type="button"
              onClick={() => onChange("")}
              className="text-slate-400 hover:text-rose-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
          ) : (
            <Upload className="h-4 w-4 text-slate-500" />
          )}
          {uploading ? "Uploading..." : value ? "Replace file" : "Upload file"}
        </button>
      </div>
      {helperText && <p className="text-xs text-slate-500">{helperText}</p>}
      {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
    </div>
  );
}

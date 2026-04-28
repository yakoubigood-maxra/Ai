"use client";

import { useState } from "react";
import { uploadPdf } from "../lib/api";
import { UploadResponse } from "../lib/types";

type Props = {
  onUploaded: (response: UploadResponse) => void;
};

export default function UploadBox({ onUploaded }: Props) {
  const [status, setStatus] = useState<string[]>([]);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      setError("Only PDF files are accepted.");
      return;
    }

    setError("");
    setLoading(true);
    setStatus(["Uploading"]);

    try {
      const result = await uploadPdf(file);
      setStatus(result.pipeline_status);
      onUploaded(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <h2 className="mb-2 text-xl font-semibold">Upload PDF</h2>
      <p className="mb-4 text-sm text-slate-600">Upload one PDF and wait until it is ready for chat.</p>
      <input type="file" accept="application/pdf" onChange={handleUpload} disabled={loading} />

      <div className="mt-4 space-y-1 text-sm">
        {status.map((s) => (
          <p key={s}>• {s}</p>
        ))}
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </div>
  );
}

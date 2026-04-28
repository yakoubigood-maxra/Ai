"use client";

import { FileItem } from "../lib/types";

type Props = {
  files: FileItem[];
  selectedFileId?: string;
  onSelect: (fileId: string) => void;
};

export default function FileSidebar({ files, selectedFileId, onSelect }: Props) {
  return (
    <aside className="w-full rounded-lg bg-white p-4 shadow">
      <h2 className="mb-3 text-lg font-semibold">Uploaded PDFs</h2>
      <div className="space-y-2">
        {files.length === 0 ? (
          <p className="text-sm text-slate-500">No files yet.</p>
        ) : (
          files.map((f) => (
            <button
              key={f.id}
              className={`w-full rounded border p-2 text-left text-sm ${selectedFileId === f.id ? "border-blue-500 bg-blue-50" : "border-slate-200"}`}
              onClick={() => onSelect(f.id)}
              type="button"
            >
              <div className="font-medium">{f.filename}</div>
              <div className="text-xs text-slate-500">status: {f.status}</div>
            </button>
          ))
        )}
      </div>
    </aside>
  );
}

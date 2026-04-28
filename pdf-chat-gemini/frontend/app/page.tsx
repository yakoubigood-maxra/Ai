"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import FileSidebar from "../components/FileSidebar";
import UploadBox from "../components/UploadBox";
import { listFiles } from "../lib/api";
import { FileItem, UploadResponse } from "../lib/types";

export default function HomePage() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [selected, setSelected] = useState<string | undefined>();

  async function refreshFiles() {
    const data = await listFiles();
    setFiles(data);
    if (!selected && data.length) setSelected(data[0].id);
  }

  useEffect(() => {
    refreshFiles().catch(console.error);
  }, []);

  function onUploaded(upload: UploadResponse) {
    refreshFiles().catch(console.error);
    setSelected(upload.file_id);
  }

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="mb-6 text-3xl font-bold">PDF Chat with Gemini</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <UploadBox onUploaded={onUploaded} />
          <div className="mt-4">
            <Link className="text-blue-600 underline" href="/chat">
              Go to chat
            </Link>
          </div>
        </div>
        <FileSidebar files={files} selectedFileId={selected} onSelect={setSelected} />
      </div>
    </main>
  );
}

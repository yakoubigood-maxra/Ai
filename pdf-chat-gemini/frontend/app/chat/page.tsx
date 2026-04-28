"use client";

import { useEffect, useState } from "react";
import ChatPanel from "../../components/ChatPanel";
import FileSidebar from "../../components/FileSidebar";
import { listFiles } from "../../lib/api";
import { FileItem } from "../../lib/types";

export default function ChatPage() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [selected, setSelected] = useState<string | undefined>();

  useEffect(() => {
    listFiles()
      .then((data) => {
        setFiles(data);
        setSelected(data[0]?.id);
      })
      .catch(console.error);
  }, []);

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="mb-6 text-3xl font-bold">Chat</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <FileSidebar files={files} selectedFileId={selected} onSelect={setSelected} />
        <div className="md:col-span-2">
          <ChatPanel fileId={selected} />
        </div>
      </div>
    </main>
  );
}

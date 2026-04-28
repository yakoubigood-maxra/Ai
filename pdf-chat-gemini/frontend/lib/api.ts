import { AskResponse, FileItem, UploadResponse } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

async function check<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = "Request failed";
    try {
      const body = await res.json();
      msg = body.detail || msg;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export async function healthCheck(): Promise<{ status: string }> {
  return check(await fetch(`${API_BASE}/health`, { cache: "no-store" }));
}

export async function listFiles(): Promise<FileItem[]> {
  return check(await fetch(`${API_BASE}/files`, { cache: "no-store" }));
}

export async function uploadPdf(file: File): Promise<UploadResponse> {
  const fd = new FormData();
  fd.append("file", file);
  return check(
    await fetch(`${API_BASE}/upload-pdf`, {
      method: "POST",
      body: fd,
    }),
  );
}

export async function askQuestion(fileId: string, question: string): Promise<AskResponse> {
  return check(
    await fetch(`${API_BASE}/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ file_id: fileId, question }),
    }),
  );
}

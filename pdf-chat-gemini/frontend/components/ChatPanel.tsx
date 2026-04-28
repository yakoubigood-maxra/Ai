"use client";

import { useState } from "react";
import { askQuestion } from "../lib/api";
import { AskResponse } from "../lib/types";

type Props = {
  fileId?: string;
};

export default function ChatPanel({ fileId }: Props) {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<AskResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function ask() {
    if (!fileId) {
      setError("Select a file first.");
      return;
    }
    if (!question.trim()) return;

    setLoading(true);
    setError("");
    try {
      const response = await askQuestion(fileId, question);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to ask question.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-lg bg-white p-6 shadow">
      <h2 className="mb-2 text-xl font-semibold">Chat with PDF</h2>
      <div className="flex gap-2">
        <input
          className="w-full rounded border border-slate-300 px-3 py-2"
          placeholder="Ask a question about the selected PDF"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button className="rounded bg-blue-600 px-4 py-2 text-white" onClick={ask} disabled={loading} type="button">
          {loading ? "Asking..." : "Ask"}
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {result && (
        <div className="mt-4 rounded bg-slate-50 p-4">
          <p className="font-medium">Answer</p>
          <p className="mt-1 text-sm">{result.answer}</p>
          {result.citations.length > 0 && <p className="mt-2 text-sm text-slate-700">Source: {result.citations.join(", ")}</p>}
        </div>
      )}
    </section>
  );
}

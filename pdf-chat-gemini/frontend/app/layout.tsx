import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PDF Chat with Gemini",
  description: "Upload PDFs and ask grounded questions with citations",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

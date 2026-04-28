export type FileItem = {
  id: string;
  filename: string;
  status: string;
  created_at: string;
  total_pages: number;
  total_chunks: number;
};

export type UploadResponse = {
  file_id: string;
  filename: string;
  total_pages: number;
  total_chunks: number;
  pipeline_status: string[];
};

export type AskResponse = {
  answer: string;
  citations: string[];
  pages: number[];
  chunks_used: number;
};

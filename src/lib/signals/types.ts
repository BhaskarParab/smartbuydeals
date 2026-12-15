export type SignalSource =
  | "google-news"
  | "reddit"
  | "deals"
  | "wikipedia-launches"
  | "sales-calendar";

export type Signal = {
  id: string;
  title: string;
  url: string;
  source: SignalSource;
  category: string;
  publishedAt: string; // ISO timestamp
  snippet?: string;
  score?: number; // Reddit upvotes, when available
};

export type SourceResult = {
  source: SignalSource;
  ok: boolean;
  signals: Signal[];
  error?: string;
};

export type SignalsByCategory = Record<string, Signal[]>;

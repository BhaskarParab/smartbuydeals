export type Override = {
  category: string;
  forceVerdict: "buy-now" | "wait" | "unknown";
  reason: string;
  expiresAt: string; // ISO timestamp
};

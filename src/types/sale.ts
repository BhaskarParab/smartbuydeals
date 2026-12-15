export type SaleType = "annual" | "seasonal";
export type SaleStatus = "expected" | "confirmed";

export type BestCategory = {
  category: string;
  note: string;
};

export type Sale = {
  slug: string;
  name: string;
  store: string;
  type: SaleType;
  expectedStart: string;
  expectedEnd: string;
  status: SaleStatus;
  lastVerified: string;
  summary: string;
  bestCategories: BestCategory[];
  tips: string[];
  affiliateUrl: string;
};

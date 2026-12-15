export type CategoryConfig = {
  id: string;
  label: string;
  keywords: string[];
  launchProducts?: string[];
  waitWindowDays?: number;
};

export const CATEGORIES: CategoryConfig[] = [
  {
    id: "smartphones",
    label: "Smartphones",
    keywords: [
      "smartphone", "mobile", "iphone", "galaxy", "pixel", "oneplus",
      "nothing phone", "samsung phone", "xiaomi", "realme", "vivo", "oppo",
    ],
    launchProducts: ["iPhone", "Samsung Galaxy S", "Google Pixel", "OnePlus"],
    waitWindowDays: 30,
  },
  {
    id: "laptops",
    label: "Laptops",
    keywords: [
      "laptop", "macbook", "thinkpad", "notebook", "ultrabook",
      "gaming laptop", "chromebook",
    ],
    launchProducts: ["MacBook", "Dell XPS", "HP Spectre", "Lenovo ThinkPad"],
    waitWindowDays: 30,
  },
  {
    id: "fashion",
    label: "Fashion",
    keywords: [
      "fashion", "apparel", "clothing", "myntra", "ajio", "footwear",
      "shoes", "sneakers", "end of season", "eos",
    ],
    waitWindowDays: 30,
  },
  {
    id: "tv",
    label: "TVs",
    keywords: ["tv", "television", "smart tv", "oled", "qled", "android tv"],
    launchProducts: [],
    waitWindowDays: 30,
  },
  {
    id: "appliances",
    label: "Appliances",
    keywords: [
      "appliance", "refrigerator", "washing machine", "ac", "air conditioner",
      "microwave", "chimney", "water purifier",
    ],
    waitWindowDays: 30,
  },
  {
    id: "headphones",
    label: "Headphones",
    keywords: [
      "headphone", "headphones", "earphone", "earbuds", "wireless earbuds",
      "audio", "noise cancelling",
    ],
    waitWindowDays: 30,
  },
];

export function getCategoryById(id: string): CategoryConfig | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function getCategoryByLabel(label: string): CategoryConfig | undefined {
  return CATEGORIES.find((c) => c.label.toLowerCase() === label.toLowerCase());
}

export const LIVE_SALE_PHRASES = [
  "live now", "starts today", "kicks off", "kick off", "begins today",
  "goes live", "is live", "live from", "day 1", "day one",
];

export const UPCOMING_SALE_PHRASES = [
  "announced", "coming soon", "upcoming sale", "starts on", "starting",
  "to begin", "from", "dates", "schedule",
];

export const DEFAULT_WAIT_WINDOW_DAYS = 30;
export const RECENT_NEWS_DAYS = 4;
export const RECENT_DEALS_DAYS = 3;
export const LAUNCH_RECENT_DAYS = 30;
export const MIN_DEALS_FOR_LIVE = 3;
export const MIN_REDDIT_SCORE = 10;

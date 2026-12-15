import type { Deal, DealConfidence } from "@/types/news";

const STORES = [
  "amazon",
  "flipkart",
  "myntra",
  "ajio",
  "croma",
  "reliance",
  "vijay sales",
  "reliance digital",
  "tata cliq",
  "paytm mall",
];

function detectStore(text: string): string | undefined {
  const lower = text.toLowerCase();
  for (const store of STORES) {
    if (lower.includes(store)) {
      return store
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
    }
  }
  return undefined;
}

function detectDiscount(text: string): number | undefined {
  const m = text.match(/(\d{1,2})\s*%\s*(off|discount|off|cut)?/i);
  if (m) {
    const n = Number(m[1]);
    if (n > 0 && n <= 99) return n;
  }
  const m2 = text.match(/flat\s*(\d{1,2})\s*%/i);
  if (m2) {
    const n = Number(m2[1]);
    if (n > 0 && n <= 99) return n;
  }
  return undefined;
}

function detectDate(text: string, publishedAt?: string): string | undefined {
  const m = text.match(
    /\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}(st|nd|rd|th)?,?\s*\d{4}?\b/i
  );
  if (m) return m[0];
  if (publishedAt) {
    try {
      return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(publishedAt));
    } catch {
      return undefined;
    }
  }
  return undefined;
}

function detectProduct(title: string): string {
  let product = title
    .replace(/\|.*$/, "")
    .replace(/-.*$/, "")
    .replace(/\b(sale|offer|deal|discount|off|starts|live|now|today)\b/gi, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  if (!product || product.length < 3) product = title;
  return product.slice(0, 80);
}

function ruleBased(
  title: string,
  snippet: string | undefined,
  publishedAt: string | undefined
): Deal | null {
  const text = (title + " " + (snippet ?? "")).trim();
  if (!text) return null;

  const store = detectStore(text);
  const discount = detectDiscount(text);
  const date = detectDate(text, publishedAt);

  const hasSomething = Boolean(store || discount || date);
  if (!hasSomething) return null;

  let confidence: DealConfidence = "low";
  if (store && discount) confidence = "medium";
  if (store && discount && date) confidence = "high";

  return {
    product: detectProduct(title),
    discountPercent: discount,
    store,
    date,
    confidence,
    source: "rule",
  };
}

type EnrichProvider = "gemini" | "groq" | "none";

function detectProvider(): EnrichProvider {
  if (typeof process !== "undefined" && process.env.GEMINI_API_KEY)
    return "gemini";
  if (typeof process !== "undefined" && process.env.GROQ_API_KEY)
    return "groq";
  return "none";
}

async function callGemini(
  apiKey: string,
  text: string
): Promise<Deal | null> {
  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" +
    apiKey;
  const body = {
    contents: [
      {
        parts: [
          {
            text: `Extract deal info from this article text. Return ONLY valid JSON with keys: product (string), discountPercent (number or null), store (string or null), date (string or null). Be conservative: only include fields you can see in the text. Text: "${text}"`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0,
      maxOutputTokens: 200,
      responseMimeType: "application/json",
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const raw =
    data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  const json = raw.replace(/```json/g, "").replace(/```/g, "").trim();
  try {
    const parsed = JSON.parse(json);
    return {
      product: String(parsed.product ?? "").slice(0, 80) || text.slice(0, 80),
      discountPercent:
        typeof parsed.discountPercent === "number"
          ? parsed.discountPercent
          : undefined,
      store: parsed.store ? String(parsed.store) : undefined,
      date: parsed.date ? String(parsed.date) : undefined,
      confidence: "high",
      source: "ai",
    } as Deal;
  } catch {
    return null;
  }
}

async function callGroq(apiKey: string, text: string): Promise<Deal | null> {
  const body = {
    model: "llama-3.1-8b-instant",
    temperature: 0,
    max_tokens: 200,
    messages: [
      {
        role: "system",
        content:
          "You extract deal info from article text. Return ONLY valid JSON with keys: product, discountPercent (number or null), store (string or null), date (string or null). Be conservative.",
      },
      { role: "user", content: `Text: "${text}"` },
    ],
  };

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const raw = data.choices?.[0]?.message?.content ?? "";
  const json = raw.replace(/```json/g, "").replace(/```/g, "").trim();
  try {
    const parsed = JSON.parse(json);
    return {
      product: String(parsed.product ?? "").slice(0, 80) || text.slice(0, 80),
      discountPercent:
        typeof parsed.discountPercent === "number"
          ? parsed.discountPercent
          : undefined,
      store: parsed.store ? String(parsed.store) : undefined,
      date: parsed.date ? String(parsed.date) : undefined,
      confidence: "high",
      source: "ai",
    } as Deal;
  } catch {
    return null;
  }
}

/**
 * Enriches one already-fetched article with structured deal info.
 * Uses Gemini/Groq when an API key is present, otherwise falls back to a
 * lightweight rule-based extraction. Never scrapes — only works on text the
 * caller already fetched legally.
 */
export async function enrichArticle(input: {
  title: string;
  snippet?: string;
  publishedAt?: string;
}): Promise<Deal | null> {
  const text = (input.title + " " + (input.snippet ?? "")).trim();
  if (!text) return null;

  const provider = detectProvider();
  if (provider === "gemini" && process.env.GEMINI_API_KEY) {
    const ai = await callGemini(process.env.GEMINI_API_KEY, text);
    if (ai) return ai;
  }
  if (provider === "groq" && process.env.GROQ_API_KEY) {
    const ai = await callGroq(process.env.GROQ_API_KEY, text);
    if (ai) return ai;
  }

  return ruleBased(input.title, input.snippet, input.publishedAt);
}

export function dealBadgeLabel(d: Deal): string {
  if (d.source === "ai") return "AI-extracted";
  return "Rule-based";
}

export function dealConfidenceLabel(c: DealConfidence): string {
  const map: Record<DealConfidence, string> = {
    low: "Low confidence",
    medium: "Medium confidence",
    high: "High confidence",
  };
  return map[c];
}

export function formatDiscount(d: Deal): string {
  if (d.discountPercent != null) return `Up to ${d.discountPercent}% off`;
  return "Discount not mentioned";
}

export function formatStore(d: Deal): string {
  return d.store || "Store not mentioned";
}

export function formatProduct(d: Deal): string {
  return d.product || "Product not mentioned";
}

export function formatDate(d: Deal): string {
  return d.date || "Date not mentioned";
}

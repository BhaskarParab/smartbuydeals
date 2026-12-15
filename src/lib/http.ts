const UA_HEADER =
  "SmartBuyDealBot/1.0 (contact: hello@smartbuydeal.in)";

// Revalidation window: 30 to 60 minutes (in seconds)
export const REVALIDATE_SECONDS = 3600;
export const FETCH_TIMEOUT_MS = 6000;

export async function fetchWithTimeout(
  url: string,
  opts: { timeoutMs?: number; revalidateSeconds?: number; headers?: Record<string, string> } = {}
): Promise<string | null> {
  const { timeoutMs = FETCH_TIMEOUT_MS, revalidateSeconds = REVALIDATE_SECONDS, headers = {} } = opts;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": UA_HEADER,
        Accept: "*/*",
        ...headers,
      },
      next: { revalidate: revalidateSeconds },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export { UA_HEADER };

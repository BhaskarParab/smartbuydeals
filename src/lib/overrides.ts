import type { Override } from "@/types/override";
import overridesData from "../../data/overrides.json";

export type OverridesFile = Override[];

const overrides: OverridesFile = (overridesData as OverridesFile) ?? [];

export function readOverrides(
  categoryId: string,
  now: Date
): Override | null {
  const nowMs = now.getTime();
  for (const o of overrides) {
    if (o.category !== categoryId) continue;
    if (new Date(o.expiresAt).getTime() <= nowMs) continue;
    return o;
  }
  return null;
}

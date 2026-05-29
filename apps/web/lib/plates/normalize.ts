import { z } from "zod";

const NormalizedPlateSchema = z.object({
  raw: z.string(),
  normalized: z.string(),
  wilayaCode: z.number().int().min(1).max(58).optional(),
});

export type NormalizedPlate = z.infer<typeof NormalizedPlateSchema>;

/**
 * Normalizes Algerian plates toward `WW·NNN·X` where possible.
 * - Accepts separators: `·`, `-`, spaces
 * - Uppercases trailing letter
 */
export function normalizePlate(input: string): NormalizedPlate {
  const raw = input.trim();
  // Support numeric-only plates (MVP): 1..8 digits
  if (/^\d{1,8}$/.test(raw)) {
    return NormalizedPlateSchema.parse({ raw, normalized: raw });
  }
  const cleaned = raw.replace(/[.\u00B7]/g, "·");
  const parts = cleaned
    .replace(/[\s\-]+/g, "·")
    .split("·")
    .filter(Boolean);

  // Most common expected shape: [WW, NNN, X]
  if (parts.length === 3) {
    const ww = parts[0]!.padStart(2, "0");
    const nnn = parts[1]!.padStart(3, "0");
    const x = parts[2]!.toUpperCase();
    const normalized = `${ww}·${nnn}·${x}`;
    const wilayaCode = parseInt(ww, 10);
    return NormalizedPlateSchema.parse({
      raw,
      normalized,
      wilayaCode: Number.isFinite(wilayaCode) ? wilayaCode : undefined,
    });
  }

  // Fallback: keep alnum + separators, collapse whitespace.
  const normalized = raw
    .toUpperCase()
    .replace(/\s+/g, " ")
    .replace(/[.\-]/g, "·");

  const wwMatch = normalized.match(/^(\d{1,2})\D/);
  const wilayaCode = wwMatch ? parseInt(wwMatch[1]!, 10) : undefined;

  return NormalizedPlateSchema.parse({ raw, normalized, wilayaCode });
}

export function isValidAlgerianPlate(normalized: string) {
  // Strict: `WW·NNN·X` where X is A-Z
  return /^\d{2}·\d{3}·[A-Z]$/.test(normalized);
}

export function isValidSupportedPlate(normalized: string) {
  return isValidAlgerianPlate(normalized) || /^\d{1,8}$/.test(normalized);
}


/**
 * Product resolver – Step 3.4
 * Normalizes user search input and resolves brand + model for checklist lookup.
 * UI should always use this before building or requesting a checklist.
 */

export type ResolvedBrand = 'Apple' | 'Samsung' | 'OnePlus' | 'Xiaomi';

export interface ProductResolution {
  brand: ResolvedBrand;
  /** Display-friendly model name (e.g. "iPhone 15 Pro"). */
  model: string;
  /** Normalized string for staticChecklist matching (e.g. "iphone 15 pro"). */
  templateKey: string;
}

/** Normalize user input: lowercase, trim, collapse spaces, remove stray punctuation. */
function normalizeInput(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[,.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Capitalize first letter of each word for display. */
function toDisplayModel(s: string): string {
  return s
    .split(' ')
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

/**
 * Detect brand from normalized tokens.
 * Order matters: check Apple (iphone/apple) before Samsung (galaxy could be confused otherwise).
 */
function detectBrand(normalized: string): ResolvedBrand | null {
  if (/\b(iphone|apple)\b/i.test(normalized)) return 'Apple';
  if (/\b(oneplus|nord)\b/i.test(normalized)) return 'OnePlus';
  if (/\b(samsung|galaxy|s23|s24|a54|a34)\b/i.test(normalized)) return 'Samsung';
  if (/\b(xiaomi|redmi|poco)\b/i.test(normalized)) return 'Xiaomi';
  return null;
}

/**
 * Resolve product from raw user input (e.g. "iPhone 15", "s23 ultra", "oneplus 12").
 * Returns null if brand cannot be detected.
 */
export function resolveProduct(raw: string): ProductResolution | null {
  const normalized = normalizeInput(raw);
  if (!normalized) return null;

  const brand = detectBrand(normalized);
  if (!brand) return null;

  const templateKey = normalized;
  const model = toDisplayModel(normalized);

  return { brand, model, templateKey };
}

/**
 * Static checklist loader – Step 3.3
 * Loads brand configs from data/*.json and builds basic checklist sections.
 */

import type {
  ChecklistSection,
  StaticChecklistBrandFile,
  StaticChecklistModelFamily,
} from './checklistTypes';

import iphoneData from '@/data/iphone.json';
import samsungData from '@/data/samsung.json';
import oneplusData from '@/data/oneplus.json';
import xiaomiData from '@/data/xiaomi.json';

const brandToData: Record<string, StaticChecklistBrandFile> = {
  Apple: iphoneData as StaticChecklistBrandFile,
  Samsung: samsungData as StaticChecklistBrandFile,
  OnePlus: oneplusData as StaticChecklistBrandFile,
  Xiaomi: xiaomiData as StaticChecklistBrandFile,
};

/** Normalize model string for matching: lowercase, collapse spaces. */
function normalizeForMatch(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * Returns the brand config for the given brand name, or null if not found.
 * Brand should be one of: "Apple" | "Samsung" | "OnePlus" | "Xiaomi".
 */
export function getBrandConfig(
  brand: string
): StaticChecklistBrandFile | null {
  const key = brand.trim();
  return brandToData[key] ?? null;
}

/**
 * Finds the first model family whose `match` array contains a string that
 * matches the normalized model (substring or exact). Returns that family or
 * the first one as fallback.
 */
export function resolveModelConfig(
  brandConfig: StaticChecklistBrandFile,
  normalizedModel: string
): StaticChecklistModelFamily {
  const normalized = normalizeForMatch(normalizedModel);
  const families = brandConfig.modelFamilies;

  if (!families.length) {
    throw new Error(`No model families in brand config for ${brandConfig.brand}`);
  }

  for (const family of families) {
    const matches = family.match ?? [];
    for (const m of matches) {
      const normMatch = normalizeForMatch(m);
      if (normMatch === normalized || normalized.includes(normMatch) || normMatch.includes(normalized)) {
        return family;
      }
    }
  }

  return families[0];
}

/**
 * Builds the basic checklist (sections with steps) for the given brand and model.
 * Returns the sections array for use in /verify and /checklist.
 * If brand is unknown, returns [].
 */
export function buildBasicChecklist(
  brand: string,
  model: string
): ChecklistSection[] {
  const config = getBrandConfig(brand);
  if (!config) return [];

  const family = resolveModelConfig(config, model);
  return family.sections ?? [];
}

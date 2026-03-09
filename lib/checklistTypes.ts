/**
 * Checklist engine types – Step 3.1
 * Used by static JSON templates and (later) AI-generated steps.
 */

export const CHECKLIST_CATEGORIES = [
  'packaging',
  'identity',
  'hardware',
  'accessories',
  'camera',
  'speaker',
  'display',
  'battery',
] as const;

export type ChecklistCategory = (typeof CHECKLIST_CATEGORIES)[number];

export type ChecklistStepSource = 'static' | 'ai';

export interface ChecklistStep {
  id: string;
  title: string;
  description?: string;
  category: ChecklistCategory;
  /** When true, failing this step should be highlighted (e.g. on report). */
  critical?: boolean;
  source: ChecklistStepSource;
}

export interface ChecklistSection {
  id: string;
  title: string;
  description?: string;
  steps: ChecklistStep[];
}

/**
 * Shape of static JSON files under data/ (e.g. iphone.json, samsung.json).
 * Used by the static checklist loader.
 */
export interface StaticChecklistModelFamily {
  match: string[];
  displayName: string;
  sections: ChecklistSection[];
}

export interface StaticChecklistBrandFile {
  brand: string;
  modelFamilies: StaticChecklistModelFamily[];
}

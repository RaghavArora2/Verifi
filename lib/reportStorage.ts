/**
 * Shared keys and types for sessionStorage (report + generated sections).
 * Written by checklist page / verify page, read by report page / checklist page.
 */

import type { ChecklistSection } from './checklistTypes';

export const REPORT_STORAGE_KEY = 'openbox-check-report';

export interface StoredReport {
  product: string;
  brand: string;
  model: string;
  checklistType: 'basic' | 'advanced';
  totalSteps: number;
  stepStatus: Record<string, 'done' | 'problem'>;
  problemNotes: Record<string, string>;
  problemStepIds: string[];
}

export function getStoredReport(): StoredReport | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(REPORT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredReport;
  } catch {
    return null;
  }
}

export function clearStoredReport(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(REPORT_STORAGE_KEY);
}

/** Key for pre-generated checklist sections (basic + advanced from API). Used when navigating from verify with Advanced. */
export const GENERATED_SECTIONS_KEY = 'openbox-check-generated-sections';

export interface StoredGeneratedSections {
  basicChecklist: ChecklistSection[];
  advancedChecklist: ChecklistSection[];
}

export function getGeneratedSections(): StoredGeneratedSections | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(GENERATED_SECTIONS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredGeneratedSections;
  } catch {
    return null;
  }
}

export function setGeneratedSections(data: StoredGeneratedSections): void {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(GENERATED_SECTIONS_KEY, JSON.stringify(data));
}

export function clearGeneratedSections(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(GENERATED_SECTIONS_KEY);
}

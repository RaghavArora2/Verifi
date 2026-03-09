/**
 * Lightweight client-side event logger for key flows.
 * Replace with your analytics tool (e.g. Vercel Analytics, GA) when ready.
 */

export type AnalyticsEvent =
  | 'landing_view'
  | 'verify_started'
  | 'checklist_completed'
  | 'report_view';

export function track(event: AnalyticsEvent, payload?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  const data = { event, ...payload, ts: new Date().toISOString() };
  if (process.env.NODE_ENV === 'development') {
    console.log('[OpenBox Check]', data);
  }
  // Optional: send to your analytics endpoint
  // fetch('/api/analytics', { method: 'POST', body: JSON.stringify(data) });
}

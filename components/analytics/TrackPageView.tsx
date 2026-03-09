'use client';

import { useEffect } from 'react';
import { track, type AnalyticsEvent } from '@/lib/analytics';

export interface TrackPageViewProps {
  event: AnalyticsEvent;
}

/** Fires a single page-view event on mount (client-only). */
export function TrackPageView({ event }: TrackPageViewProps) {
  useEffect(() => {
    track(event);
  }, [event]);
  return null;
}

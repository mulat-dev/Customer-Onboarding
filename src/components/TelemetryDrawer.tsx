import React from 'react';
import type { TelemetryEvent } from '../types/onboarding';

interface TelemetryDrawerProps {
  events: TelemetryEvent[];
  docVerified: boolean;
  errorCount: number;
  saveCount: number;
  isOpen: boolean;
}

export const TelemetryDrawer: React.FC<TelemetryDrawerProps> = ({
  events,
  docVerified,
  errorCount,
  saveCount,
  isOpen,
}) => {
  if (!isOpen) return null;

  return (
    <aside
      id="telemetry-drawer"
      className="bg-light-surface-container-low border-t-[1.5px] lg:border-t-0 lg:border-l-[1.5px] border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-xs">
          <span className="material-symbols-outlined text-[18px] text-accent" aria-hidden="true">
            analytics
          </span>
          <h2 className="font-title text-title-md text-light-on-surface">Usability Telemetry</h2>
        </div>
        <span
          role="status"
          className="inline-flex items-center justify-center min-w-[24px] px-gutter-xs py-0.5 rounded-sm bg-light-surface-container-high text-light-on-surface border border-light-outline-variant tabular-nums"
        >
          <span id="metric-events" className="font-mono text-mono-md">
            {events.length}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-3 gap-gutter-xs">
        <div className="p-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col">
          <span className="font-label text-label-md text-light-on-surface-variant">Docs</span>
          <span id="metric-docs" className="font-mono text-mono-md text-light-on-surface tabular-nums">
            {docVerified ? '1 / 1' : '0 / 1'}
          </span>
        </div>
        <div className="p-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col">
          <span className="font-label text-label-md text-light-on-surface-variant">Errors</span>
          <span id="metric-errors" className="font-mono text-mono-md text-light-on-surface tabular-nums">
            {errorCount}
          </span>
        </div>
        <div className="p-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col">
          <span className="font-label text-label-md text-light-on-surface-variant">Saves</span>
          <span id="metric-saves" className="font-mono text-mono-md text-light-on-surface tabular-nums">
            {saveCount}
          </span>
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-gutter-xs min-h-[240px]">
        <span className="font-label text-label-md text-light-on-surface-variant">
          Live Event Stream
        </span>
        <ul
          id="telemetry-log"
          aria-live="polite"
          className="flex flex-col gap-gutter-xs max-h-[540px] overflow-y-auto pr-1"
        >
          {events.map((ev) => {
            const cls =
              ev.level === 'error'
                ? 'border-light-error bg-light-error-container/30'
                : ev.level === 'success'
                ? 'border-success bg-success-container/40'
                : 'border-light-outline-variant bg-light-surface-container-lowest';

            return (
              <li
                key={ev.id}
                className={`p-gutter-sm rounded border ${cls} flex flex-col gap-0.5`}
              >
                <div className="flex items-center justify-between gap-gutter-xs min-w-0">
                  <span className="font-mono text-mono-md text-light-on-surface font-medium truncate min-w-0">
                    {ev.name}
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums shrink-0">
                    {ev.ts}
                  </span>
                </div>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {ev.detail}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
};

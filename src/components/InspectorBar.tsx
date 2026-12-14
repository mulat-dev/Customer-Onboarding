import React from 'react';
import type { InspectorMode } from '../types/onboarding';

interface InspectorBarProps {
  mode: InspectorMode;
  sidebarOpen: boolean;
  telemetryOpen: boolean;
  onSelectMode: (mode: InspectorMode) => void;
  onOpenSidebar: () => void;
  onToggleTelemetry: () => void;
}

const MODES: { id: InspectorMode; label: string }[] = [
  { id: 'live', label: 'Live Flow' },
  { id: 'empty', label: 'Empty' },
  { id: 'uploading', label: 'Scanning' },
  { id: 'error', label: 'Error' },
  { id: 'verified', label: 'Verified' },
];

export const InspectorBar: React.FC<InspectorBarProps> = ({
  mode,
  sidebarOpen,
  telemetryOpen,
  onSelectMode,
  onOpenSidebar,
  onToggleTelemetry,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-outline-variant">
      <div className="flex flex-wrap items-center gap-gutter-sm">
        {!sidebarOpen && (
          <button
            type="button"
            id="toggle-sidebar-desktop"
            onClick={onOpenSidebar}
            aria-expanded={sidebarOpen}
            aria-controls="steps-drawer"
            className="hidden lg:inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border-[1.5px] border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-[120ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              left_panel_open
            </span>
            <span>Steps</span>
          </button>
        )}

        <span className="font-label text-label-md text-light-on-surface-variant whitespace-nowrap">
          Inspector Mode:
        </span>
        <div
          className="flex flex-wrap items-center gap-gutter-xs"
          role="group"
          aria-label="Simulate document verification states"
        >
          {MODES.map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectMode(item.id)}
                aria-pressed={active}
                className={`px-gutter-sm py-gutter-xs rounded border-[1.5px] font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-[120ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  active
                    ? 'border-light-primary bg-light-primary text-light-on-primary'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        id="toggle-inspector-desktop"
        onClick={onToggleTelemetry}
        aria-expanded={telemetryOpen}
        aria-controls="telemetry-drawer"
        className="hidden lg:inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border-[1.5px] border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-[120ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          monitoring
        </span>
        <span>{telemetryOpen ? 'Hide Telemetry' : 'Show Telemetry'}</span>
      </button>
    </div>
  );
};

import React from 'react';
import type { StepId, StepStatus } from '../types/onboarding';

export interface StepDefinition {
  id: StepId;
  title: string;
  icon: string;
}

export const ONBOARDING_STEPS: StepDefinition[] = [
  { id: 'organization', title: 'Organization Profile', icon: 'apartment' },
  { id: 'residency', title: 'Data Residency', icon: 'public' },
  { id: 'documents', title: 'Document Verification', icon: 'description' },
  { id: 'webhooks', title: 'SSO & Webhooks', icon: 'webhook' },
  { id: 'review', title: 'Review & Provision', icon: 'verified_user' },
];

interface StepRailProps {
  activeStep: StepId;
  completedSteps: Record<StepId, boolean>;
  autosaveTime: string;
  isSaving: boolean;
  isOpen: boolean;
  onSelectStep: (step: StepId) => void;
  onClose: () => void;
}

export const StepRail: React.FC<StepRailProps> = ({
  activeStep,
  completedSteps,
  autosaveTime,
  isSaving,
  isOpen,
  onSelectStep,
  onClose,
}) => {
  const getStepStatus = (stepId: StepId): StepStatus => {
    if (stepId === activeStep) return 'in_progress';
    if (completedSteps[stepId]) return 'complete';
    return 'pending';
  };

  return (
    <>
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/60 lg:hidden transition-opacity duration-200"
        />
      )}

      <aside
        id="steps-drawer"
        aria-label="Onboarding navigation drawer"
        className={`fixed inset-y-0 left-0 z-40 w-[272px] bg-[#900090] text-white border-r-[1.5px] border-[#550055] p-gutter-lg flex flex-col justify-between gap-gutter-lg overflow-y-auto transition-transform duration-200 ease-out lg:static lg:w-auto lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-xl lg:shadow-none' : '-translate-x-full lg:hidden'
        }`}
      >
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <div className="w-8 h-8 rounded bg-[#120B24] text-[#00F5D4] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  shield_lock
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-title text-title-md text-white leading-tight truncate">
                  Customer Onboarding
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Collapse navigation drawer"
              title="Collapse steps drawer"
              className="inline-flex items-center justify-center w-8 h-8 rounded bg-[#120B24] border-[1.5px] border-[#46317A] text-white hover:border-[#00F5D4] hover:text-[#00F5D4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5D4] shrink-0 cursor-pointer transition-colors duration-[120ms]"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                left_panel_close
              </span>
            </button>
          </div>

          <nav aria-label="Onboarding steps" className="flex flex-col gap-gutter-xs">
            {ONBOARDING_STEPS.map((step) => {
              const status = getStepStatus(step.id);
              const isCurrent = status === 'in_progress';
              const isComplete = status === 'complete';

              const statusLabel = isCurrent
                ? 'In progress'
                : isComplete
                ? 'Complete'
                : 'Pending';

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onSelectStep(step.id)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`w-full text-left flex items-start gap-gutter-sm p-gutter-sm rounded border-[1.5px] transition-colors duration-[120ms] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5D4] ${
                    isCurrent
                      ? 'border-[#00F5D4] bg-[#120B24]'
                      : 'border-transparent hover:bg-[#AD00AD] hover:border-white/30'
                  }`}
                >
                  {isComplete ? (
                    <span
                      className="w-6 h-6 rounded-full bg-[#120B24] text-[#00F5D4] flex items-center justify-center shrink-0 mt-0.5 material-symbols-outlined text-[16px]"
                      aria-hidden="true"
                    >
                      check
                    </span>
                  ) : isCurrent ? (
                    <span
                      className="w-6 h-6 rounded-full bg-[#00F5D4] text-[#120B24] flex items-center justify-center shrink-0 mt-0.5 material-symbols-outlined text-[16px]"
                      aria-hidden="true"
                    >
                      {step.icon}
                    </span>
                  ) : (
                    <span
                      className="w-6 h-6 rounded-full bg-[#8A008A] text-white flex items-center justify-center shrink-0 mt-0.5 material-symbols-outlined text-[16px]"
                      aria-hidden="true"
                    >
                      {step.icon}
                    </span>
                  )}

                  <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                    <span className="font-label text-label-lg text-white truncate">
                      {step.title}
                    </span>
                    <span
                      className={`font-body text-body-sm ${
                        isCurrent ? 'text-[#00F5D4]' : 'text-white/90'
                      }`}
                    >
                      {statusLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-gutter-md border-t border-white/25 flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span
              id="autosave-badge"
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-[#120B24] text-[#00F5D4] border border-[#00F5D4]/40"
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                {isSaving ? 'sync' : 'cloud_done'}
              </span>
              <span className="font-label text-label-md">
                {isSaving ? 'Saving...' : 'Autosaved'}
              </span>
            </span>
            <span
              id="autosave-time"
              className="font-mono text-mono-md text-white tabular-nums"
            >
              {autosaveTime}
            </span>
          </div>

          <p className="font-body text-body-sm text-white/90 text-balance">
            Accepted formats: PDF, PNG, or JPG up to 10 MB per artifact.
          </p>
        </div>
      </aside>
    </>
  );
};

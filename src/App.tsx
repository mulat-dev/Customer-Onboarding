import { useCallback, useEffect, useRef, useState } from 'react';
import { DocumentVerificationStep } from './components/DocumentVerificationStep';
import { InspectorBar } from './components/InspectorBar';
import {
  DataResidencyStep,
  OrganizationProfileStep,
  ReviewProvisionStep,
  SsoWebhooksStep,
} from './components/OnboardingSteps';
import { StepRail } from './components/StepRail';
import { TelemetryDrawer } from './components/TelemetryDrawer';
import type {
  DocumentValidationErrors,
  InspectorMode,
  OnboardingState,
  StepId,
  TelemetryEvent,
  TelemetryLevel,
} from './types/onboarding';
import {
  ALLOWED_EXTENSION_RE,
  MAX_FILE_SIZE_BYTES,
  SAMPLE_VERIFIED_DOCUMENT,
  computeFileSha256,
  formatBytes,
  formatTimeNow,
  shortenHash,
} from './utils/fileVerification';

const STORAGE_KEY = 'customer_onboarding_v1';

function createInitialState(): OnboardingState {
  return {
    activeStep: 'organization',
    completedSteps: {
      organization: false,
      residency: false,
      documents: false,
      webhooks: false,
      review: false,
    },
    organization: {
      legalName: 'Northstar Cloud Inc.',
      entityType: 'Delaware C-Corp',
      ein: '84-3920148',
      jurisdiction: 'Delaware, United States',
      primaryContactEmail: 'security@northstarcloud.io',
    },
    residency: {
      region: 'us-east-1',
      kmsMode: 'AWS KMS Customer-Managed (CMK)',
      retentionDays: '2555 days (7 years)',
      auditImmutableLock: true,
    },
    documents: {
      docStatus: 'empty',
      scanProgress: 68,
      scanningFileName: 'northstar_cert_good_standing.pdf',
      document: null,
      signatoryName: '',
      signatoryTitle: '',
      useDigitalAttestation: false,
      policyAttested: false,
    },
    webhooks: {
      ssoProvider: 'okta',
      idpEntityId: 'http://www.okta.com/exk9f82m0n3pQ1xZ5d7',
      acsUrl: 'https://vault.northstarcloud.io/sso/saml/northstar-cloud/acs',
      webhookUrl: 'https://security.northstarcloud.io/webhooks/onboarding',
      webhookSigningSecret: 'whsec_8f92c1e04b7a...49d1',
      webhookTested: false,
    },
    provisioned: false,
    provisionedAt: null,
    vaultId: null,
  };
}

export default function App() {
  const [state, setState] = useState<OnboardingState>(() => createInitialState());
  const [inspectorMode, setInspectorMode] = useState<InspectorMode>('live');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [telemetryOpen, setTelemetryOpen] = useState(true);
  const [autosaveTime, setAutosaveTime] = useState('--:--:--');
  const [isSaving, setIsSaving] = useState(false);
  const [errorCount, setErrorCount] = useState(0);
  const [saveCount, setSaveCount] = useState(0);
  const [docErrors, setDocErrors] = useState<DocumentValidationErrors>({});
  const [showErrorSummary, setShowErrorSummary] = useState(false);

  const [events, setEvents] = useState<TelemetryEvent[]>(() => [
    {
      id: 'init-1',
      ts: formatTimeNow(),
      name: 'onboarding.step_viewed',
      detail: 'Entered Step 1: Organization Profile',
      level: 'info',
    },
  ]);

  const errorBannerRef = useRef<HTMLDivElement | null>(null);
  const scanTimerRef = useRef<number[]>([]);
  const saveTimeoutRef = useRef<number | null>(null);

  const clearScanTimers = useCallback(() => {
    scanTimerRef.current.forEach((id) => window.clearTimeout(id));
    scanTimerRef.current = [];
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark');
    root.setAttribute('data-palette', 'terracotta');
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && typeof window !== 'undefined' && window.innerWidth < 1024) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearScanTimers();
      if (saveTimeoutRef.current) {
        window.clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [clearScanTimers]);

  const logEvent = useCallback((name: string, detail: string, level: TelemetryLevel = 'info') => {
    const newEvent: TelemetryEvent = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ts: formatTimeNow(),
      name,
      detail,
      level,
    };
    setEvents((prev) => [newEvent, ...prev].slice(0, 30));
  }, []);

  const triggerAutosave = useCallback(
    (reason: string, snapshot?: OnboardingState) => {
      const now = formatTimeNow();
      setIsSaving(true);
      setSaveCount((prev) => prev + 1);
      setAutosaveTime(now);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot ?? state));
      } catch {
        // Ignore storage quota errors in restricted sandboxes
      }
      logEvent('autosave.persisted', `Draft saved (${reason})`, 'success');
      if (saveTimeoutRef.current) {
        window.clearTimeout(saveTimeoutRef.current);
      }
      saveTimeoutRef.current = window.setTimeout(() => {
        setIsSaving(false);
      }, 220);
    },
    [logEvent, state]
  );

  const navigateToStep = useCallback(
    (step: StepId) => {
      setShowErrorSummary(false);
      setDocErrors({});
      setState((prev) => ({ ...prev, activeStep: step }));
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setSidebarOpen(false);
      }
      const labels: Record<StepId, string> = {
        organization: 'Step 1: Organization Profile',
        residency: 'Step 2: Data Residency',
        documents: 'Step 3: Document Verification',
        webhooks: 'Step 4: SSO & Webhooks',
        review: 'Step 5: Review & Provision',
      };
      logEvent('onboarding.step_viewed', `Entered ${labels[step]}`);
    },
    [logEvent]
  );

  const startSimulatedScan = useCallback(
    (
      fileName: string,
      resolvedSize: string,
      resolvedFullHash: string,
      resolvedShortHash: string
    ) => {
      clearScanTimers();
      setInspectorMode('live');
      setDocErrors((prev) => ({ ...prev, doc: undefined }));
      setShowErrorSummary(false);

      setState((prev) => ({
        ...prev,
        documents: {
          ...prev.documents,
          docStatus: 'uploading',
          scanningFileName: fileName,
          scanProgress: 24,
          document: null,
        },
      }));
      logEvent('document.upload_started', fileName);

      const t1 = window.setTimeout(() => {
        setState((prev) => ({
          ...prev,
          documents: { ...prev.documents, scanProgress: 68 },
        }));
      }, 180);

      const t2 = window.setTimeout(() => {
        setState((prev) => {
          const next: OnboardingState = {
            ...prev,
            documents: {
              ...prev.documents,
              docStatus: 'verified',
              scanProgress: 100,
              document: {
                name: fileName,
                sizeFormatted: resolvedSize,
                sha256Short: resolvedShortHash,
                sha256Full: resolvedFullHash,
                verifiedAt: 'Clean',
              },
            },
          };
          triggerAutosave('document_upload', next);
          return next;
        });
        logEvent('document.checksum_verified', `${fileName} (SHA-256 clean)`, 'success');
      }, 550);

      scanTimerRef.current = [t1, t2];
    },
    [clearScanTimers, logEvent, triggerAutosave]
  );

  const handleUploadFile = async (file: File) => {
    if (!ALLOWED_EXTENSION_RE.test(file.name) || file.size > MAX_FILE_SIZE_BYTES) {
      setErrorCount((prev) => prev + 1);
      setDocErrors((prev) => ({
        ...prev,
        doc: 'Unsupported file or exceeds 10 MB. Upload a PDF, PNG, or JPG.',
      }));
      logEvent('document.validation_failed', file.name, 'error');
      return;
    }

    const fullHash = await computeFileSha256(file);
    const shortHash = shortenHash(fullHash);
    const formattedSize = formatBytes(file.size);
    startSimulatedScan(file.name, formattedSize, fullHash, shortHash);
  };

  const handleAttachSample = () => {
    startSimulatedScan(
      SAMPLE_VERIFIED_DOCUMENT.name,
      SAMPLE_VERIFIED_DOCUMENT.sizeFormatted,
      SAMPLE_VERIFIED_DOCUMENT.sha256Full,
      SAMPLE_VERIFIED_DOCUMENT.sha256Short
    );
  };

  const handleRemoveDocument = () => {
    clearScanTimers();
    setInspectorMode('live');
    setState((prev) => ({
      ...prev,
      completedSteps: { ...prev.completedSteps, documents: false },
      documents: {
        ...prev.documents,
        docStatus: 'empty',
        scanProgress: 0,
        document: null,
      },
    }));
    logEvent('document.removed', 'Certificate of Incorporation cleared');
  };

  const handleDocFieldChange = (field: 'signatoryName' | 'signatoryTitle', value: string) => {
    setDocErrors((prev) => ({ ...prev, [field]: undefined }));
    setState((prev) => ({
      ...prev,
      documents: { ...prev.documents, [field]: value },
    }));
  };

  const handleToggleDigitalAttestation = () => {
    setState((prev) => {
      const nextToggle = !prev.documents.useDigitalAttestation;
      const next: OnboardingState = {
        ...prev,
        documents: {
          ...prev.documents,
          useDigitalAttestation: nextToggle,
          policyAttested: nextToggle ? prev.documents.policyAttested : false,
        },
      };
      logEvent('disclosure.toggled', `digital_attestation=${nextToggle}`);
      triggerAutosave('digital_attestation', next);
      return next;
    });
    setDocErrors((prev) => ({ ...prev, policyAttested: undefined }));
  };

  const handleTogglePolicyAgreed = (agreed: boolean) => {
    setDocErrors((prev) => ({ ...prev, policyAttested: undefined }));
    setState((prev) => {
      const next: OnboardingState = {
        ...prev,
        documents: { ...prev.documents, policyAttested: agreed },
      };
      triggerAutosave('policy_attestation', next);
      return next;
    });
  };

  const validateDocumentStep = useCallback(
    (overrideDocsEmpty = false): boolean => {
      const nextErrors: DocumentValidationErrors = {};
      let errs = 0;

      const isDocVerified = !overrideDocsEmpty && state.documents.docStatus === 'verified';
      if (!isDocVerified) {
        nextErrors.doc = 'Upload and verify your Certificate of Incorporation before continuing.';
        errs += 1;
      }

      if (overrideDocsEmpty || !state.documents.signatoryName.trim()) {
        nextErrors.signatoryName = 'Enter the authorized signatory full name.';
        errs += 1;
      }

      if (overrideDocsEmpty || !state.documents.signatoryTitle.trim()) {
        nextErrors.signatoryTitle = 'Enter the signatory corporate title.';
        errs += 1;
      }

      if (
        !overrideDocsEmpty &&
        state.documents.useDigitalAttestation &&
        !state.documents.policyAttested
      ) {
        nextErrors.policyAttested =
          'Confirm the digital policy attestation checkbox to proceed without a PDF upload.';
        errs += 1;
      }

      setDocErrors(nextErrors);

      if (errs > 0) {
        setErrorCount((prev) => prev + errs);
        setShowErrorSummary(true);
        window.setTimeout(() => {
          errorBannerRef.current?.focus();
        }, 0);
        logEvent('step.validation_failed', `Document step blocked (${errs} errors)`, 'error');
        return false;
      }

      setShowErrorSummary(false);
      logEvent('step.completed', 'Document verification passed', 'success');
      return true;
    },
    [logEvent, state.documents]
  );

  const handleContinueDocuments = () => {
    if (!validateDocumentStep(false)) return;

    setState((prev) => {
      const next: OnboardingState = {
        ...prev,
        activeStep: 'webhooks',
        completedSteps: { ...prev.completedSteps, documents: true },
      };
      triggerAutosave('document_step_completed', next);
      return next;
    });
    logEvent('onboarding.step_viewed', 'Entered Step 4: SSO & Webhooks');
  };

  const handleInspectorSelect = (mode: InspectorMode) => {
    clearScanTimers();
    setInspectorMode(mode);
    setShowErrorSummary(false);
    setDocErrors({});

    if (mode === 'empty' || mode === 'live') {
      setState((prev) => ({
        ...prev,
        activeStep: 'documents',
        documents: {
          ...prev.documents,
          docStatus: 'empty',
          scanProgress: 0,
          document: null,
        },
      }));
    } else if (mode === 'uploading') {
      setState((prev) => ({
        ...prev,
        activeStep: 'documents',
        documents: {
          ...prev.documents,
          docStatus: 'uploading',
          scanProgress: 68,
          scanningFileName: 'northstar_cert_good_standing.pdf',
          document: null,
        },
      }));
    } else if (mode === 'verified') {
      setState((prev) => ({
        ...prev,
        activeStep: 'documents',
        documents: {
          ...prev.documents,
          docStatus: 'verified',
          scanProgress: 100,
          document: SAMPLE_VERIFIED_DOCUMENT,
          signatoryName: 'Elena Lin',
          signatoryTitle: 'VP of Security & Compliance',
        },
      }));
    } else if (mode === 'error') {
      setState((prev) => ({
        ...prev,
        activeStep: 'documents',
        documents: {
          ...prev.documents,
          docStatus: 'empty',
          scanProgress: 0,
          document: null,
          signatoryName: '',
          signatoryTitle: '',
        },
      }));
      validateDocumentStep(true);
    }

    logEvent('inspector.state_switched', `Previewing ${mode} state`);
  };

  const handleTestWebhook = () => {
    setState((prev) => {
      const next: OnboardingState = {
        ...prev,
        webhooks: { ...prev.webhooks, webhookTested: true },
      };
      triggerAutosave('webhook_test', next);
      return next;
    });
    logEvent('webhook.test_dispatched', 'Delivered signed verification ping (200 OK)', 'success');
  };

  const handleProvisionVault = () => {
    const vaultId = `vault_ns_${Math.random().toString(36).slice(2, 8)}`;
    const now = formatTimeNow();
    setState((prev) => {
      const next: OnboardingState = {
        ...prev,
        completedSteps: { ...prev.completedSteps, review: true },
        provisioned: true,
        provisionedAt: now,
        vaultId,
      };
      triggerAutosave('vault_provisioned', next);
      return next;
    });
    logEvent('vault.provisioned', `SOC 2 vault ${vaultId} active`, 'success');
  };

  const handleResetWorkflow = () => {
    clearScanTimers();
    const fresh = createInitialState();
    setState(fresh);
    setInspectorMode('live');
    setErrorCount(0);
    setSaveCount(0);
    setAutosaveTime('--:--:--');
    setDocErrors({});
    setShowErrorSummary(false);
    logEvent('onboarding.step_viewed', 'Entered Step 1: Organization Profile');
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface font-body">
      <a
        href="#main-stage"
        className="sr-only focus:not-sr-only focus:fixed focus:top-gutter-sm focus:left-gutter-sm focus:z-50 focus:px-gutter-md focus:py-gutter-sm focus:rounded focus:bg-light-primary focus:text-light-on-primary font-label text-label-md"
      >
        Skip to document verification
      </a>

      <div
        className={`min-h-screen flex flex-col lg:grid ${
          sidebarOpen && telemetryOpen
            ? 'lg:grid-cols-[268px_minmax(0,1fr)_340px]'
            : sidebarOpen
            ? 'lg:grid-cols-[268px_minmax(0,1fr)]'
            : telemetryOpen
            ? 'lg:grid-cols-[minmax(0,1fr)_340px]'
            : 'lg:grid-cols-[minmax(0,1fr)]'
        }`}
      >
        <div className="lg:hidden bg-[#900090] text-white border-b-[1.5px] border-[#550055] px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              id="toggle-sidebar-mobile"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-expanded={sidebarOpen}
              aria-controls="steps-drawer"
              aria-label="Open onboarding steps drawer"
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-[#120B24] border-[1.5px] border-[#46317A] text-white hover:border-[#00F5D4] hover:text-[#00F5D4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5D4] shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                menu
              </span>
            </button>
            <div className="w-7 h-7 rounded bg-[#120B24] text-[#00F5D4] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                shield_lock
              </span>
            </div>
            <span className="font-title text-title-md text-white truncate">
              Customer Onboarding
            </span>
          </div>

          <button
            type="button"
            id="toggle-inspector-mobile"
            onClick={() => setTelemetryOpen((prev) => !prev)}
            aria-expanded={telemetryOpen}
            aria-controls="telemetry-drawer"
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-[#120B24] border-[1.5px] border-[#46317A] font-label text-label-md text-[#00F5D4] whitespace-nowrap shrink-0 cursor-pointer hover:border-[#00F5D4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5D4]"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              monitoring
            </span>
            <span>Telemetry</span>
          </button>
        </div>

        <StepRail
          activeStep={state.activeStep}
          completedSteps={state.completedSteps}
          autosaveTime={autosaveTime}
          isSaving={isSaving}
          isOpen={sidebarOpen}
          onSelectStep={navigateToStep}
          onClose={() => setSidebarOpen(false)}
        />

        <main id="main-stage" className="p-gutter-lg lg:p-gutter-xl flex flex-col items-center">
          <div className="w-full max-w-[720px] flex flex-col gap-gutter-lg">
            <InspectorBar
              mode={inspectorMode}
              sidebarOpen={sidebarOpen}
              telemetryOpen={telemetryOpen}
              onSelectMode={handleInspectorSelect}
              onOpenSidebar={() => setSidebarOpen(true)}
              onToggleTelemetry={() => setTelemetryOpen((prev) => !prev)}
            />

            {state.activeStep === 'organization' && (
              <OrganizationProfileStep
                data={state.organization}
                onChange={(patch) =>
                  setState((prev) => ({
                    ...prev,
                    organization: { ...prev.organization, ...patch },
                  }))
                }
                onContinue={() => {
                  setState((prev) => {
                    const next: OnboardingState = {
                      ...prev,
                      activeStep: 'residency',
                      completedSteps: { ...prev.completedSteps, organization: true },
                    };
                    triggerAutosave('organization_profile', next);
                    return next;
                  });
                  logEvent('onboarding.step_viewed', 'Entered Step 2: Data Residency');
                }}
              />
            )}

            {state.activeStep === 'residency' && (
              <DataResidencyStep
                data={state.residency}
                onChange={(patch) =>
                  setState((prev) => ({
                    ...prev,
                    residency: { ...prev.residency, ...patch },
                  }))
                }
                onBack={() => navigateToStep('organization')}
                onContinue={() => {
                  setState((prev) => {
                    const next: OnboardingState = {
                      ...prev,
                      activeStep: 'documents',
                      completedSteps: { ...prev.completedSteps, residency: true },
                    };
                    triggerAutosave('data_residency', next);
                    return next;
                  });
                  logEvent('onboarding.step_viewed', 'Entered Step 3: Document Verification');
                }}
              />
            )}

            {state.activeStep === 'documents' && (
              <DocumentVerificationStep
                data={state.documents}
                errors={docErrors}
                showErrorSummary={showErrorSummary}
                errorBannerRef={errorBannerRef}
                onUploadFile={handleUploadFile}
                onAttachSample={handleAttachSample}
                onRemoveDocument={handleRemoveDocument}
                onFieldChange={handleDocFieldChange}
                onToggleDigitalAttestation={handleToggleDigitalAttestation}
                onTogglePolicyAgreed={handleTogglePolicyAgreed}
                onBack={() => navigateToStep('residency')}
                onContinue={handleContinueDocuments}
              />
            )}

            {state.activeStep === 'webhooks' && (
              <SsoWebhooksStep
                data={state.webhooks}
                onChange={(patch) =>
                  setState((prev) => ({
                    ...prev,
                    webhooks: { ...prev.webhooks, ...patch },
                  }))
                }
                onTestWebhook={handleTestWebhook}
                onBack={() => navigateToStep('documents')}
                onContinue={() => {
                  setState((prev) => {
                    const next: OnboardingState = {
                      ...prev,
                      activeStep: 'review',
                      completedSteps: { ...prev.completedSteps, webhooks: true },
                    };
                    triggerAutosave('sso_webhooks', next);
                    return next;
                  });
                  logEvent('onboarding.step_viewed', 'Entered Step 5: Review & Provision');
                }}
              />
            )}

            {state.activeStep === 'review' && (
              <ReviewProvisionStep
                state={state}
                onJumpToStep={navigateToStep}
                onBack={() => navigateToStep('webhooks')}
                onProvision={handleProvisionVault}
                onReset={handleResetWorkflow}
              />
            )}
          </div>
        </main>

        <TelemetryDrawer
          events={events}
          docVerified={state.documents.docStatus === 'verified'}
          errorCount={errorCount}
          saveCount={saveCount}
          isOpen={telemetryOpen}
        />
      </div>
    </div>
  );
}

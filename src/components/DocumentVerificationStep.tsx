import React, { useRef, useState } from 'react';
import type {
  DocumentValidationErrors,
  DocumentVerificationData,
} from '../types/onboarding';

interface DocumentVerificationStepProps {
  data: DocumentVerificationData;
  errors: DocumentValidationErrors;
  showErrorSummary: boolean;
  errorBannerRef: React.RefObject<HTMLDivElement | null>;
  onUploadFile: (file: File) => void;
  onAttachSample: () => void;
  onRemoveDocument: () => void;
  onFieldChange: (field: 'signatoryName' | 'signatoryTitle', value: string) => void;
  onToggleDigitalAttestation: () => void;
  onTogglePolicyAgreed: (agreed: boolean) => void;
  onBack: () => void;
  onContinue: () => void;
}

export const DocumentVerificationStep: React.FC<DocumentVerificationStepProps> = ({
  data,
  errors,
  showErrorSummary,
  errorBannerRef,
  onUploadFile,
  onAttachSample,
  onRemoveDocument,
  onFieldChange,
  onToggleDigitalAttestation,
  onTogglePolicyAgreed,
  onBack,
  onContinue,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelection = (file: File | undefined) => {
    if (!file) return;
    onUploadFile(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileSelection(file);
  };

  const statusBadge =
    data.docStatus === 'verified'
      ? {
          text: 'Verified',
          cls: 'bg-success-container text-on-success-container border border-success/30',
        }
      : data.docStatus === 'uploading'
      ? {
          text: 'Scanning',
          cls: 'bg-accent-container text-on-accent-container border border-accent/40',
        }
      : {
          text: 'Required',
          cls: 'bg-light-surface-container-high text-light-on-surface-variant',
        };

  return (
    <>
      {showErrorSummary && (
        <div
          ref={errorBannerRef}
          id="error-summary-banner"
          tabIndex={-1}
          role="alert"
          className="flex items-start gap-gutter-sm p-gutter-md rounded bg-light-error-container text-light-on-error-container border-[1.5px] border-light-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error"
        >
          <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">
            error
          </span>
          <div className="flex-1 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg">
              Document verification checks need attention
            </span>
            <span className="font-body text-body-sm">
              Upload a valid Certificate of Incorporation (PDF/PNG) and confirm your authorized signatory.
            </span>
          </div>
        </div>
      )}

      <header className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
          Step 3 of 5 · Document verification
        </span>
        <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
          Customer Onboarding
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
          Upload corporate registration records so our compliance team can verify entity ownership before provisioning your vault.
        </p>
      </header>

      {/* Document 1: Certificate of Incorporation */}
      <article className="bg-light-surface-container-lowest border-[1.5px] border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-title text-title-lg text-light-on-surface">
              Certificate of Incorporation *
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              State filing or Certificate of Good Standing issued within the last 12 months.
            </p>
          </div>
          <span
            id="doc1-status-badge"
            className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full font-label text-label-md shrink-0 ${statusBadge.cls}`}
          >
            {statusBadge.text}
          </span>
        </header>

        {data.docStatus === 'empty' && (
          <div
            id="doc1-dropzone"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`p-gutter-lg rounded border border-dashed flex flex-col items-center text-center gap-gutter-sm transition-colors duration-[120ms] ${
              isDragging
                ? 'bg-light-surface-container border-light-primary'
                : 'bg-light-surface-container-low border-light-outline-variant'
            }`}
          >
            <span
              className="material-symbols-outlined text-[28px] text-light-on-surface-variant"
              aria-hidden="true"
            >
              upload_file
            </span>
            <div className="flex flex-col gap-gutter-xs max-w-sm">
              <span className="font-title text-title-md text-light-on-surface">
                Drop your corporate filing here
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                PDF, PNG, or JPG up to 10 MB. Files are scanned and SHA-256 hashed on upload.
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-gutter-xs">
              <label className="cursor-pointer inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-10 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container focus-within:ring-2 focus-within:ring-light-primary transition-colors duration-[120ms] whitespace-nowrap shrink-0">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  attach_file
                </span>
                <span>Choose File</span>
                <input
                  ref={fileInputRef}
                  id="doc1-file-input"
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => handleFileSelection(e.target.files?.[0])}
                  className="sr-only"
                />
              </label>

              <button
                type="button"
                id="btn-attach-sample-doc1"
                onClick={onAttachSample}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-10 rounded bg-light-surface-container-lowest border-[1.5px] border-light-outline-variant text-light-on-surface font-label text-label-md hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer transition-colors duration-[120ms] whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  description
                </span>
                <span>Use Sample Filing PDF</span>
              </button>
            </div>
          </div>
        )}

        {data.docStatus === 'uploading' && (
          <div
            id="doc1-scanning"
            className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-sm min-w-0">
              <div
                className="w-5 h-5 rounded-full border-2 border-light-outline-variant border-t-light-primary animate-spin shrink-0"
                aria-hidden="true"
              />
              <div className="flex flex-col min-w-0">
                <span
                  id="doc1-scan-name"
                  className="font-label text-label-md text-light-on-surface truncate"
                >
                  {data.scanningFileName}
                </span>
                <span className="font-mono text-mono-md text-light-on-surface-variant">
                  Running malware scan &amp; SHA-256 verification...
                </span>
              </div>
            </div>
            <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums shrink-0">
              {data.scanProgress}%
            </span>
          </div>
        )}

        {data.docStatus === 'verified' && data.document && (
          <div
            id="doc1-verified"
            className="p-gutter-md rounded bg-success-container/45 border border-success flex items-center justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span
                className="material-symbols-outlined text-[22px] text-on-success-container shrink-0"
                aria-hidden="true"
              >
                verified
              </span>
              <div className="flex flex-col min-w-0">
                <span
                  id="doc1-verified-name"
                  className="font-label text-label-lg text-on-success-container truncate"
                >
                  {data.document.name}
                </span>
                <span
                  id="doc1-verified-meta"
                  title={`SHA-256: ${data.document.sha256Full}`}
                  className="font-mono text-mono-md text-on-success-container/80 truncate tabular-nums"
                >
                  {data.document.sizeFormatted} · sha256:{data.document.sha256Short} · {data.document.verifiedAt}
                </span>
              </div>
            </div>
            <button
              type="button"
              id="btn-remove-doc1"
              onClick={onRemoveDocument}
              aria-label="Remove Certificate of Incorporation"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md hover:border-light-error hover:text-light-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary shrink-0 cursor-pointer transition-colors duration-[120ms]"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                delete
              </span>
              <span>Remove</span>
            </button>
          </div>
        )}

        {errors.doc && (
          <span
            id="err-doc1"
            role="alert"
            className="font-body text-body-sm text-light-error flex items-center gap-gutter-xs"
          >
            {errors.doc}
          </span>
        )}
      </article>

      {/* Document 2 + Progressive Disclosure Signatory Attestation */}
      <article className="bg-light-surface-container-lowest border-[1.5px] border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-title text-title-lg text-light-on-surface">
              Authorized Signatory &amp; Policy Attestation
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Confirm the executive officer authorized to sign your SOC 2 compliance charter.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Authorized Signatory Name *
            </span>
            <input
              id="field-signatory-name"
              type="text"
              value={data.signatoryName}
              onChange={(e) => onFieldChange('signatoryName', e.target.value)}
              placeholder="e.g., Elena Lin"
              aria-describedby={errors.signatoryName ? 'err-signatory-name' : undefined}
              aria-invalid={Boolean(errors.signatoryName)}
              className={`w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] font-body text-body-md focus:outline-none focus:ring-1 ${
                errors.signatoryName
                  ? 'border-light-error focus:border-light-error focus:ring-light-error'
                  : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
              }`}
            />
            {errors.signatoryName && (
              <span
                id="err-signatory-name"
                role="alert"
                className="font-body text-body-sm text-light-error"
              >
                {errors.signatoryName}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Corporate Title *
            </span>
            <input
              id="field-signatory-title"
              type="text"
              value={data.signatoryTitle}
              onChange={(e) => onFieldChange('signatoryTitle', e.target.value)}
              placeholder="e.g., VP of Security & Compliance"
              aria-describedby={errors.signatoryTitle ? 'err-signatory-title' : undefined}
              aria-invalid={Boolean(errors.signatoryTitle)}
              className={`w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] font-body text-body-md focus:outline-none focus:ring-1 ${
                errors.signatoryTitle
                  ? 'border-light-error focus:border-light-error focus:ring-light-error'
                  : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
              }`}
            />
            {errors.signatoryTitle && (
              <span
                id="err-signatory-title"
                role="alert"
                className="font-body text-body-sm text-light-error"
              >
                {errors.signatoryTitle}
              </span>
            )}
          </label>
        </div>

        {/* Progressive Disclosure: Digital Attestation Alternative */}
        <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-lg text-light-on-surface">
                Use digital attestation in place of Information Security Policy PDF
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Recommended if your InfoSec policy is still in draft review.
              </span>
            </div>
            <button
              type="button"
              id="toggle-digital-attest"
              role="switch"
              aria-checked={data.useDigitalAttestation}
              aria-controls="digital-attest-panel"
              onClick={onToggleDigitalAttestation}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-[120ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                data.useDigitalAttestation
                  ? 'bg-light-primary'
                  : 'bg-light-surface-container-highest'
              }`}
            >
              <span className="sr-only">Toggle digital policy attestation</span>
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-light-surface-container-lowest shadow-sm transition-transform duration-[120ms] ${
                  data.useDigitalAttestation ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {data.useDigitalAttestation && (
            <div className="flex flex-col gap-gutter-xs">
              <label
                id="digital-attest-panel"
                className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant flex items-start gap-gutter-sm cursor-pointer"
              >
                <input
                  id="field-policy-agree"
                  type="checkbox"
                  checked={data.policyAttested}
                  onChange={(e) => onTogglePolicyAgreed(e.target.checked)}
                  className="mt-1 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary cursor-pointer"
                />
                <span className="font-body text-body-sm text-light-on-surface">
                  I attest that our organization maintains written access-control and incident-response procedures and will upload the signed policy PDF within 14 days.
                </span>
              </label>
              {errors.policyAttested && (
                <span role="alert" className="font-body text-body-sm text-light-error">
                  {errors.policyAttested}
                </span>
              )}
            </div>
          )}
        </div>
      </article>

      {/* Step Actions */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <button
          type="button"
          id="btn-back"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-10 rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline-variant hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-[120ms] cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span className="font-label text-label-lg">Back to Residency</span>
        </button>

        <button
          type="button"
          id="btn-continue"
          onClick={onContinue}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-10 rounded bg-light-primary text-light-on-primary border-[1.5px] border-light-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-[120ms] cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="font-label text-label-lg">Save &amp; Continue to Webhooks</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </div>
    </>
  );
};

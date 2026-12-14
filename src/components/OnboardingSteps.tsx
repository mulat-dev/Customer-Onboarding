import React, { useState } from 'react';
import type {
  DataResidencyData,
  OnboardingState,
  OrganizationProfileData,
  SsoWebhooksData,
} from '../types/onboarding';

/* ---------------- Step 1: Organization Profile ---------------- */

interface OrganizationProfileStepProps {
  data: OrganizationProfileData;
  onChange: (next: Partial<OrganizationProfileData>) => void;
  onContinue: () => void;
}

export const OrganizationProfileStep: React.FC<OrganizationProfileStepProps> = ({
  data,
  onChange,
  onContinue,
}) => {
  return (
    <>
      <header className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
          Step 1 of 5 · Organization profile
        </span>
        <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
          Customer Onboarding
        </h1>
      </header>

      <article className="bg-light-surface-container-lowest border-[1.5px] border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-title text-title-lg text-light-on-surface">
              Corporate Entity Registration
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Must match the legal name shown on your Certificate of Incorporation.
            </p>
          </div>
          <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-high text-light-on-surface-variant font-label text-label-md shrink-0">
            Required
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">Legal Entity Name *</span>
            <input
              type="text"
              value={data.legalName}
              onChange={(e) => onChange({ legalName: e.target.value })}
              className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">Entity Structure *</span>
            <select
              value={data.entityType}
              onChange={(e) => onChange({ entityType: e.target.value })}
              className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="Delaware C-Corp">Delaware C-Corp</option>
              <option value="Delaware LLC">Delaware LLC</option>
              <option value="UK Limited Company">UK Limited Company</option>
              <option value="EU GmbH">EU GmbH</option>
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">Federal EIN / Tax ID</span>
            <input
              type="text"
              value={data.ein}
              onChange={(e) => onChange({ ein: e.target.value })}
              className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline-variant font-mono text-mono-md tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">Jurisdiction</span>
            <input
              type="text"
              value={data.jurisdiction}
              onChange={(e) => onChange({ jurisdiction: e.target.value })}
              className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs md:col-span-2">
            <span className="font-label text-label-md text-light-on-surface">
              Primary Security &amp; Compliance Contact *
            </span>
            <input
              type="email"
              value={data.primaryContactEmail}
              onChange={(e) => onChange({ primaryContactEmail: e.target.value })}
              className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>
        </div>
      </article>

      <div className="flex items-center justify-end gap-gutter-md">
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-10 rounded bg-light-primary text-light-on-primary border-[1.5px] border-light-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-[120ms] cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="font-label text-label-lg">Continue to Data Residency</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </div>
    </>
  );
};

/* ---------------- Step 2: Data Residency ---------------- */

interface DataResidencyStepProps {
  data: DataResidencyData;
  onChange: (next: Partial<DataResidencyData>) => void;
  onBack: () => void;
  onContinue: () => void;
}

const REGION_OPTIONS = [
  {
    id: 'us-east-1',
    title: 'US-East (Virginia)',
    detail: 'SOC 2 Type II primary vault · FIPS 140-3 HSM cluster',
  },
  {
    id: 'eu-central-1',
    title: 'EU-Central (Frankfurt)',
    detail: 'GDPR sovereign residency · Zero cross-border replication',
  },
  {
    id: 'ap-southeast-1',
    title: 'AP-Southeast (Singapore)',
    detail: 'APAC compliance vault · Dedicated regional encryption keys',
  },
];

export const DataResidencyStep: React.FC<DataResidencyStepProps> = ({
  data,
  onChange,
  onBack,
  onContinue,
}) => {
  return (
    <>
      <header className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
          Step 2 of 5 · Data residency
        </span>
        <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
          Customer Onboarding
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
          Select the geographic vault boundary and cryptographic key custody model for evidence artifacts and audit logs.
        </p>
      </header>

      <article className="bg-light-surface-container-lowest border-[1.5px] border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-title text-title-lg text-light-on-surface">
            Primary Vault Storage Region
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Evidence artifacts remain pinned to this jurisdiction at rest and during scanning.
          </p>
        </div>

        <div className="flex flex-col gap-gutter-sm" role="radiogroup" aria-label="Vault storage region">
          {REGION_OPTIONS.map((opt) => {
            const selected = data.region === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange({ region: opt.id })}
                className={`w-full text-left p-gutter-md rounded border-[1.5px] flex items-center justify-between gap-gutter-md cursor-pointer transition-colors duration-[120ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  selected
                    ? 'border-light-primary bg-light-surface-container-low'
                    : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary'
                }`}
              >
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-lg text-light-on-surface">{opt.title}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {opt.detail}
                  </span>
                </div>
                <span className="font-mono text-mono-md text-light-primary shrink-0">
                  {opt.id}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">Key Custody Model</span>
            <select
              value={data.kmsMode}
              onChange={(e) => onChange({ kmsMode: e.target.value })}
              className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="AWS KMS Customer-Managed (CMK)">AWS KMS Customer-Managed (CMK)</option>
              <option value="Dedicated Cloud HSM">Dedicated Cloud HSM</option>
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">Audit Log Retention</span>
            <select
              value={data.retentionDays}
              onChange={(e) => onChange({ retentionDays: e.target.value })}
              className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="2555 days (7 years)">2555 days (7 years)</option>
              <option value="1825 days (5 years)">1825 days (5 years)</option>
              <option value="365 days (1 year)">365 days (1 year)</option>
            </select>
          </label>
        </div>
      </article>

      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-10 rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline-variant hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-[120ms] cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span className="font-label text-label-lg">Back to Organization</span>
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-10 rounded bg-light-primary text-light-on-primary border-[1.5px] border-light-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-[120ms] cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="font-label text-label-lg">Continue to Documents</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </div>
    </>
  );
};

/* ---------------- Step 4: SSO & Webhooks ---------------- */

interface SsoWebhooksStepProps {
  data: SsoWebhooksData;
  onChange: (next: Partial<SsoWebhooksData>) => void;
  onTestWebhook: () => void;
  onBack: () => void;
  onContinue: () => void;
}

export const SsoWebhooksStep: React.FC<SsoWebhooksStepProps> = ({
  data,
  onChange,
  onTestWebhook,
  onBack,
  onContinue,
}) => {
  const [urlError, setUrlError] = useState<string | null>(null);

  const handleTest = () => {
    try {
      const parsed = new URL(data.webhookUrl);
      if (parsed.protocol !== 'https:') {
        setUrlError('Webhook endpoint must use HTTPS.');
        return;
      }
      setUrlError(null);
      onTestWebhook();
    } catch {
      setUrlError('Enter a valid HTTPS webhook URL before dispatching a test payload.');
    }
  };

  return (
    <>
      <header className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
          Step 4 of 5 · SSO &amp; webhooks
        </span>
        <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
          Customer Onboarding
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
          Bind your corporate identity provider and configure signed webhook callbacks for real-time evidence check notifications.
        </p>
      </header>

      <article className="bg-light-surface-container-lowest border-[1.5px] border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-title text-title-lg text-light-on-surface">
            SAML 2.0 Single Sign-On
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Enforce hardware-backed MFA through your organization’s directory.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">Identity Provider</span>
            <select
              value={data.ssoProvider}
              onChange={(e) =>
                onChange({ ssoProvider: e.target.value as SsoWebhooksData['ssoProvider'] })
              }
              className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline-variant font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="okta">Okta Workforce Identity</option>
              <option value="entra">Microsoft Entra ID</option>
              <option value="google">Google Workspace SAML</option>
              <option value="custom">Custom SAML 2.0 Metadata</option>
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">IdP Entity ID</span>
            <input
              type="text"
              value={data.idpEntityId}
              onChange={(e) => onChange({ idpEntityId: e.target.value })}
              className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline-variant font-mono text-mono-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <div className="flex flex-col gap-gutter-xs md:col-span-2">
            <span className="font-label text-label-md text-light-on-surface">
              SAML ACS Assertion URL
            </span>
            <div className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md text-light-on-surface-variant truncate">
              {data.acsUrl}
            </div>
          </div>
        </div>
      </article>

      <article className="bg-light-surface-container-lowest border-[1.5px] border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-title text-title-lg text-light-on-surface">
              Compliance Event Webhook
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Receive HMAC-SHA256 signed payloads when artifacts pass scanning or audit status changes.
            </p>
          </div>
          {data.webhookTested && (
            <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container border border-success/30 font-label text-label-md shrink-0">
              200 OK
            </span>
          )}
        </div>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface">Webhook Endpoint URL</span>
          <input
            type="url"
            value={data.webhookUrl}
            onChange={(e) => {
              setUrlError(null);
              onChange({ webhookUrl: e.target.value, webhookTested: false });
            }}
            placeholder="https://security.northstarcloud.io/webhooks/onboarding"
            className="w-full px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline-variant font-mono text-mono-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
          {urlError && (
            <span role="alert" className="font-body text-body-sm text-light-error">
              {urlError}
            </span>
          )}
        </label>

        <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs">
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            Signing Secret: {data.webhookSigningSecret}
          </span>
          <button
            type="button"
            onClick={handleTest}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs min-h-10 rounded bg-light-surface-container-lowest border-[1.5px] border-light-outline-variant text-light-on-surface font-label text-label-md hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer transition-colors duration-[120ms] whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              send
            </span>
            <span>Send Test Event</span>
          </button>
        </div>
      </article>

      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-10 rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline-variant hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-[120ms] cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span className="font-label text-label-lg">Back to Documents</span>
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-10 rounded bg-light-primary text-light-on-primary border-[1.5px] border-light-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-[120ms] cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="font-label text-label-lg">Review &amp; Provision</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </div>
    </>
  );
};

/* ---------------- Step 5: Review & Provision ---------------- */

interface ReviewProvisionStepProps {
  state: OnboardingState;
  onJumpToStep: (step: OnboardingState['activeStep']) => void;
  onBack: () => void;
  onProvision: () => void;
  onReset: () => void;
}

export const ReviewProvisionStep: React.FC<ReviewProvisionStepProps> = ({
  state,
  onJumpToStep,
  onBack,
  onProvision,
  onReset,
}) => {
  const readyForProvision =
    Boolean(state.documents.document) &&
    Boolean(state.documents.signatoryName.trim()) &&
    Boolean(state.documents.signatoryTitle.trim());

  return (
    <>
      <header className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
          Step 5 of 5 · Review &amp; provision
        </span>
        <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
          Customer Onboarding
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
          Inspect verified compliance records and finalize provisioning of your isolated SOC 2 Type II evidence vault.
        </p>
      </header>

      {state.provisioned && (
        <div
          role="status"
          className="p-gutter-lg rounded bg-success-container/50 border-[1.5px] border-success flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center gap-gutter-sm text-on-success-container">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              verified_user
            </span>
            <span className="font-title text-title-lg">
              SOC 2 Compliance Vault Provisioned
            </span>
          </div>
          <p className="font-body text-body-md text-on-success-container">
            Vault <span className="font-mono">{state.vaultId}</span> is active in{' '}
            <span className="font-mono">{state.residency.region}</span> and ready for auditor assignment.
          </p>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
            <span className="font-mono text-mono-sm text-on-success-container/80 tabular-nums">
              Provisioned at {state.provisionedAt}
            </span>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md hover:border-light-primary cursor-pointer"
            >
              Start New Verification
            </button>
          </div>
        </div>
      )}

      <article className="bg-light-surface-container-lowest border-[1.5px] border-light-outline-variant rounded p-gutter-lg flex flex-col divide-y divide-light-outline-variant">
        <div className="pb-gutter-md flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-md text-light-on-surface-variant">
              01 · Organization Profile
            </span>
            <span className="font-title text-title-md text-light-on-surface">
              {state.organization.legalName} · {state.organization.entityType}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              EIN {state.organization.ein} · {state.organization.primaryContactEmail}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep('organization')}
            className="font-label text-label-md text-light-primary hover:underline cursor-pointer shrink-0"
          >
            Edit
          </button>
        </div>

        <div className="py-gutter-md flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-md text-light-on-surface-variant">
              02 · Data Residency
            </span>
            <span className="font-title text-title-md text-light-on-surface">
              {state.residency.region} · {state.residency.kmsMode}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              Retention: {state.residency.retentionDays}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep('residency')}
            className="font-label text-label-md text-light-primary hover:underline cursor-pointer shrink-0"
          >
            Edit
          </button>
        </div>

        <div className="py-gutter-md flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-label text-label-md text-light-on-surface-variant">
              03 · Document Verification
            </span>
            {state.documents.document ? (
              <>
                <span className="font-title text-title-md text-light-on-surface truncate">
                  {state.documents.document.name}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  sha256:{state.documents.document.sha256Short} · Signatory:{' '}
                  {state.documents.signatoryName} ({state.documents.signatoryTitle})
                </span>
              </>
            ) : (
              <span className="font-body text-body-sm text-light-error">
                Missing Certificate of Incorporation or signatory confirmation
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep('documents')}
            className="font-label text-label-md text-light-primary hover:underline cursor-pointer shrink-0"
          >
            Edit
          </button>
        </div>

        <div className="pt-gutter-md flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-label text-label-md text-light-on-surface-variant">
              04 · SSO &amp; Webhooks
            </span>
            <span className="font-title text-title-md text-light-on-surface uppercase">
              {state.webhooks.ssoProvider} SAML 2.0
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">
              {state.webhooks.webhookUrl}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStep('webhooks')}
            className="font-label text-label-md text-light-primary hover:underline cursor-pointer shrink-0"
          >
            Edit
          </button>
        </div>
      </article>

      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm min-h-10 rounded bg-light-surface-container-lowest text-light-on-surface border-[1.5px] border-light-outline-variant hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-[120ms] cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span className="font-label text-label-lg">Back to Webhooks</span>
        </button>

        {!state.provisioned && (
          <button
            type="button"
            disabled={!readyForProvision}
            onClick={onProvision}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm min-h-10 rounded bg-light-primary text-light-on-primary border-[1.5px] border-light-primary hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-[120ms] cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              verified_user
            </span>
            <span className="font-label text-label-lg">Provision SOC 2 Vault</span>
          </button>
        )}
      </div>
    </>
  );
};

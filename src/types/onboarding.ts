export type StepId = 'organization' | 'residency' | 'documents' | 'webhooks' | 'review';

export type StepStatus = 'complete' | 'in_progress' | 'pending';

export type InspectorMode = 'live' | 'empty' | 'uploading' | 'error' | 'verified';

export type ColorMode = 'light' | 'dark';

export type ColorPalette = 'cobalt' | 'teal' | 'terracotta' | 'forest';

export type DocStatus = 'empty' | 'uploading' | 'verified';

export type TelemetryLevel = 'info' | 'success' | 'error';

export interface TelemetryEvent {
  id: string;
  ts: string;
  name: string;
  detail: string;
  level: TelemetryLevel;
}

export interface VerifiedDocument {
  name: string;
  sizeFormatted: string;
  sha256Short: string;
  sha256Full: string;
  verifiedAt: string;
}

export interface OrganizationProfileData {
  legalName: string;
  entityType: string;
  ein: string;
  jurisdiction: string;
  primaryContactEmail: string;
}

export interface DataResidencyData {
  region: string;
  kmsMode: string;
  retentionDays: string;
  auditImmutableLock: boolean;
}

export interface DocumentVerificationData {
  docStatus: DocStatus;
  scanProgress: number;
  scanningFileName: string;
  document: VerifiedDocument | null;
  signatoryName: string;
  signatoryTitle: string;
  useDigitalAttestation: boolean;
  policyAttested: boolean;
}

export interface SsoWebhooksData {
  ssoProvider: 'okta' | 'entra' | 'google' | 'custom';
  idpEntityId: string;
  acsUrl: string;
  webhookUrl: string;
  webhookSigningSecret: string;
  webhookTested: boolean;
}

export interface OnboardingState {
  activeStep: StepId;
  completedSteps: Record<StepId, boolean>;
  organization: OrganizationProfileData;
  residency: DataResidencyData;
  documents: DocumentVerificationData;
  webhooks: SsoWebhooksData;
  provisioned: boolean;
  provisionedAt: string | null;
  vaultId: string | null;
}

export interface DocumentValidationErrors {
  doc?: string;
  signatoryName?: string;
  signatoryTitle?: string;
  policyAttested?: string;
}

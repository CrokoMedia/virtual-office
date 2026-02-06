export type LicenseTier = 'opensource' | 'enterprise';

export interface License {
  tier: LicenseTier;
  key: string | null;
  email: string | null;
  expiresAt: Date | null;
  features: LicenseFeatures;
}

export interface LicenseFeatures {
  multiProject: boolean;
  activityExport: boolean;
  advancedFiltering: boolean;
  teamViews: boolean;
  customBranding: boolean;
  prioritySupport: boolean;
}

export interface LicenseValidationResult {
  valid: boolean;
  tier: LicenseTier;
  features: LicenseFeatures;
  error?: string;
  expiresAt?: Date;
  email?: string;
}

export const DEFAULT_OPENSOURCE_LICENSE: License = {
  tier: 'opensource',
  key: null,
  email: null,
  expiresAt: null,
  features: {
    multiProject: false, // Limited to 1 project
    activityExport: false, // No export
    advancedFiltering: false, // Basic filtering only
    teamViews: false, // No team features
    customBranding: false, // Virtual Office branding
    prioritySupport: false, // Community support only
  },
};

export const ENTERPRISE_FEATURES: LicenseFeatures = {
  multiProject: true,
  activityExport: true,
  advancedFiltering: true,
  teamViews: true,
  customBranding: true,
  prioritySupport: true,
};

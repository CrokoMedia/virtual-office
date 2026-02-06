import type { LicenseValidationResult } from '@virtual-office/shared';

class LicenseService {
  private readonly DEMO_ENTERPRISE_KEYS = [
    'DEMO-ENTERPRISE-2024',
    'TEST-ENTERPRISE-KEY',
    'VO-ENTERPRISE-DEMO',
  ];

  async validateKey(key: string): Promise<LicenseValidationResult> {
    // Simulate async validation
    await new Promise((resolve) => setTimeout(resolve, 300));

    // Demo keys for testing
    if (this.DEMO_ENTERPRISE_KEYS.includes(key.toUpperCase())) {
      return {
        valid: true,
        tier: 'enterprise',
        features: {
          multiProject: true,
          activityExport: true,
          advancedFiltering: true,
          teamViews: true,
          customBranding: true,
          prioritySupport: true,
        },
        email: 'demo@virtualoffice.dev',
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
      };
    }

    // Real validation would happen here (API call or crypto verification)
    // For MVP, only accept demo keys
    return {
      valid: false,
      tier: 'opensource',
      features: {
        multiProject: false,
        activityExport: false,
        advancedFiltering: false,
        teamViews: false,
        customBranding: false,
        prioritySupport: false,
      },
      error: 'Invalid license key. Please check your key or purchase an Enterprise license.',
    };
  }

  isFeatureAvailable(tier: 'opensource' | 'enterprise', feature: string): boolean {
    if (tier === 'enterprise') return true;
    
    // Open source limitations
    const openSourceFeatures = ['basicFiltering', 'singleProject', 'communitySupport'];
    return openSourceFeatures.includes(feature);
  }
}

export const licenseService = new LicenseService();

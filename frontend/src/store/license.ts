import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { License } from '@virtual-office/shared';
import { licenseService } from '../services/licenseService';

interface LicenseStore extends License {
  // Actions
  setLicenseKey: (key: string) => Promise<void>;
  clearLicense: () => void;
  validateLicense: () => Promise<boolean>;
  hasFeature: (feature: keyof License['features']) => boolean;
}

export const useLicenseStore = create<LicenseStore>()(
  persist(
    (set, get) => ({
      // Initial state - Open Source
      tier: 'opensource',
      key: null,
      email: null,
      expiresAt: null,
      features: {
        multiProject: false,
        activityExport: false,
        advancedFiltering: false,
        teamViews: false,
        customBranding: false,
        prioritySupport: false,
      },

      setLicenseKey: async (key: string) => {
        const validation = await licenseService.validateKey(key);

        if (validation.valid) {
          set({
            tier: validation.tier,
            key: key,
            email: validation.email || null,
            expiresAt: validation.expiresAt || null,
            features: validation.features,
          });
        } else {
          throw new Error(validation.error || 'Invalid license key');
        }
      },

      clearLicense: () =>
        set({
          tier: 'opensource',
          key: null,
          email: null,
          expiresAt: null,
          features: {
            multiProject: false,
            activityExport: false,
            advancedFiltering: false,
            teamViews: false,
            customBranding: false,
            prioritySupport: false,
          },
        }),

      validateLicense: async () => {
        const state = get();
        if (!state.key) return true; // Open source is always valid

        const validation = await licenseService.validateKey(state.key);
        if (!validation.valid) {
          // License expired or invalid
          get().clearLicense();
          return false;
        }

        return true;
      },

      hasFeature: (feature) => {
        const state = get();
        return state.features[feature];
      },
    }),
    {
      name: 'virtual-office-license',
    }
  )
);

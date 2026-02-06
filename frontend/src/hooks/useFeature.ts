import { useLicenseStore } from '../store/license';
import type { License } from '@virtual-office/shared';

/**
 * Hook to check if a specific feature is available in the current license
 */
export function useFeature(feature: keyof License['features']): boolean {
  return useLicenseStore((state) => state.hasFeature(feature));
}

/**
 * Hook to get the current license tier
 */
export function useLicenseTier(): 'opensource' | 'enterprise' {
  return useLicenseStore((state) => state.tier);
}

/**
 * Hook to get all license information
 */
export function useLicense() {
  return useLicenseStore((state) => ({
    tier: state.tier,
    key: state.key,
    email: state.email,
    expiresAt: state.expiresAt,
    features: state.features,
  }));
}

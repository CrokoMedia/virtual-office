import React, { ReactNode } from 'react';
import { Lock, Zap } from 'lucide-react';
import { useLicenseStore } from '../store/license';
import type { License } from '@virtual-office/shared';

interface FeatureGateProps {
  feature: keyof License['features'];
  children: ReactNode;
  fallback?: ReactNode;
  showUpgradePrompt?: boolean;
}

export const FeatureGate: React.FC<FeatureGateProps> = ({
  feature,
  children,
  fallback,
  showUpgradePrompt = true,
}) => {
  const hasFeature = useLicenseStore((state) => state.hasFeature(feature));

  if (hasFeature) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  if (showUpgradePrompt) {
    return (
      <div className="relative">
        <div className="pointer-events-none opacity-50 blur-sm">{children}</div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-surface-primary border-2 border-blue-500 rounded-lg p-6 shadow-xl max-w-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-500 bg-opacity-20 rounded-lg">
                <Zap className="w-6 h-6 text-blue-500" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary">Enterprise Feature</h3>
            </div>
            <p className="text-sm text-text-secondary mb-4">
              This feature is available in the Enterprise edition.
            </p>
            <a
              href="https://virtualoffice.dev/pricing"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors font-semibold text-center"
            >
              Upgrade to Enterprise
            </a>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

interface FeatureLockedProps {
  feature: keyof License['features'];
  featureName: string;
}

export const FeatureLocked: React.FC<FeatureLockedProps> = ({ feature: _feature, featureName }) => {
  return (
    <div className="bg-surface-secondary border border-surface-tertiary rounded-lg p-8 text-center">
      <div className="inline-flex p-4 bg-surface-tertiary rounded-full mb-4">
        <Lock className="w-8 h-8 text-text-secondary" />
      </div>
      <h3 className="text-lg font-semibold text-text-primary mb-2">{featureName} (Enterprise)</h3>
      <p className="text-sm text-text-secondary mb-4">
        Upgrade to Enterprise to unlock this feature
      </p>
      <a
        href="https://virtualoffice.dev/pricing"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors font-semibold"
      >
        <Zap className="w-4 h-4" />
        View Enterprise Plans
      </a>
    </div>
  );
};

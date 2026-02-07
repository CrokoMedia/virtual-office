import React, { ReactNode, useState, useEffect } from 'react';
import { Lock, Zap } from 'lucide-react';
import { useLicenseStore } from '../store/license';
import { useUpgradePromptStore } from '../store/upgrades';
import type { License } from '@virtual-office/shared';
import { UpgradePrompt } from './UpgradePrompt';

interface FeatureGateProps {
  feature: keyof License['features'];
  children: ReactNode;
  fallback?: ReactNode;
  showUpgradePrompt?: boolean;
  featureName?: string;
  featureDescription?: string;
}

const FEATURE_NAMES: Record<keyof License['features'], { name: string; description: string }> = {
  multiProject: {
    name: 'Multi-Project Workspace',
    description: 'Switch between multiple AIOS projects seamlessly in one workspace.',
  },
  activityExport: {
    name: 'Activity Export',
    description: 'Export activity logs and reports for archiving and analysis.',
  },
  advancedFiltering: {
    name: 'Advanced Filtering',
    description: 'Filter activities by agent, project, time range, and custom criteria.',
  },
  teamViews: {
    name: 'Team Collaboration Views',
    description: 'See what your team members are working on in real-time.',
  },
  customBranding: {
    name: 'Custom Branding',
    description: 'Customize the interface with your company logo and colors.',
  },
  prioritySupport: {
    name: 'Priority Support',
    description: 'Get priority email and chat support from our team.',
  },
};

export const FeatureGate: React.FC<FeatureGateProps> = ({
  feature,
  children,
  fallback,
  showUpgradePrompt = true,
  featureName,
  featureDescription,
}) => {
  const hasFeature = useLicenseStore((state) => state.hasFeature(feature));
  const canShowPrompt = useUpgradePromptStore((state) => state.canShowPrompt(feature));
  const [showPrompt, setShowPrompt] = useState(false);

  // Auto-show prompt when feature is first blocked (only if allowed)
  useEffect(() => {
    if (!hasFeature && showUpgradePrompt && canShowPrompt) {
      setShowPrompt(true);
    }
  }, [hasFeature, showUpgradePrompt, canShowPrompt]);

  if (hasFeature) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  const featureInfo = FEATURE_NAMES[feature];
  const displayName = featureName || featureInfo.name;
  const displayDescription = featureDescription || featureInfo.description;

  if (showUpgradePrompt && showPrompt) {
    return (
      <div className="relative">
        <div className="pointer-events-none opacity-50 blur-sm">{children}</div>
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div className="max-w-sm">
            <UpgradePrompt
              featureId={feature}
              featureName={displayName}
              featureDescription={displayDescription}
              onClose={() => setShowPrompt(false)}
            />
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

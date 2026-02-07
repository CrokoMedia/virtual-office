import React, { useEffect } from 'react';
import { X, Zap, ExternalLink } from 'lucide-react';
import { useUpgradePromptStore } from '../store/upgrades';

interface UpgradePromptProps {
  featureId: string;
  featureName: string;
  featureDescription: string;
  pricingUrl?: string;
  learnMoreUrl?: string;
  onClose?: () => void;
}

export const UpgradePrompt: React.FC<UpgradePromptProps> = ({
  featureId,
  featureName,
  featureDescription,
  pricingUrl = 'https://virtualoffice.dev/pricing',
  learnMoreUrl,
  onClose,
}) => {
  const { dismissPrompt, trackImpression, trackClick, canShowPrompt } = useUpgradePromptStore();

  const canShow = canShowPrompt(featureId);

  useEffect(() => {
    if (canShow) {
      trackImpression(featureId);
    }
  }, [canShow, featureId, trackImpression]);

  if (!canShow) {
    return null;
  }

  const handleUpgradeClick = () => {
    trackClick(featureId);
    window.open(pricingUrl, '_blank', 'noopener,noreferrer');
  };

  const handleLearnMoreClick = () => {
    if (learnMoreUrl) {
      trackClick(featureId);
      window.open(learnMoreUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleDismiss = () => {
    if (onClose) {
      onClose();
    }
  };

  const handleDontShowAgain = () => {
    dismissPrompt(featureId);
    if (onClose) {
      onClose();
    }
  };

  return (
    <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-2 border-blue-500 rounded-lg p-4 shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="p-2 bg-blue-500 bg-opacity-20 rounded-lg flex-shrink-0">
          <Zap className="w-5 h-5 text-blue-500" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-sm font-semibold text-text-primary">{featureName}</h3>
            <button
              onClick={handleDismiss}
              className="p-1 rounded-md hover:bg-surface-tertiary transition-colors flex-shrink-0"
              aria-label="Close"
            >
              <X className="w-4 h-4 text-text-secondary" />
            </button>
          </div>

          <p className="text-xs text-text-secondary mb-3">{featureDescription}</p>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleUpgradeClick}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded transition-colors font-semibold flex items-center gap-1"
            >
              <Zap className="w-3 h-3" />
              Upgrade to Enterprise
            </button>

            {learnMoreUrl && (
              <button
                onClick={handleLearnMoreClick}
                className="px-3 py-1.5 bg-surface-secondary hover:bg-surface-tertiary text-text-primary text-xs rounded transition-colors flex items-center gap-1"
              >
                Learn More
                <ExternalLink className="w-3 h-3" />
              </button>
            )}

            <button
              onClick={handleDontShowAgain}
              className="px-3 py-1.5 text-xs text-text-tertiary hover:text-text-secondary transition-colors"
            >
              Don't show again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


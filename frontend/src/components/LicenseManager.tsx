import React, { useState } from 'react';
import { Key, Check, X, Zap, Shield } from 'lucide-react';
import { useLicenseStore } from '../store/license';

export const LicenseManager: React.FC = () => {
  const { tier, key, email, expiresAt, features, setLicenseKey, clearLicense } = useLicenseStore();
  const [licenseInput, setLicenseInput] = useState('');
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState('');

  const isEnterprise = tier === 'enterprise';

  const handleActivate = async () => {
    if (!licenseInput.trim()) {
      setError('Please enter a license key');
      return;
    }

    setValidating(true);
    setError('');

    try {
      await setLicenseKey(licenseInput.trim());
      setLicenseInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to validate license');
    } finally {
      setValidating(false);
    }
  };

  const handleDeactivate = () => {
    if (window.confirm('Are you sure you want to deactivate your Enterprise license?')) {
      clearLicense();
      setLicenseInput('');
      setError('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Current License Status */}
      <section>
        <div className={`p-6 rounded-lg border-2 ${
          isEnterprise
            ? 'bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500'
            : 'bg-surface-secondary border-surface-tertiary'
        }`}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {isEnterprise ? (
                  <Zap className="w-5 h-5 text-blue-500" />
                ) : (
                  <Shield className="w-5 h-5 text-text-secondary" />
                )}
                <h3 className="text-lg font-semibold text-text-primary">
                  {isEnterprise ? 'Enterprise License' : 'Open Source Edition'}
                </h3>
              </div>
              {isEnterprise && email && (
                <p className="text-sm text-text-secondary">Licensed to: {email}</p>
              )}
              {isEnterprise && expiresAt && (
                <p className="text-xs text-text-tertiary mt-1">
                  Expires: {new Date(expiresAt).toLocaleDateString()}
                </p>
              )}
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              isEnterprise
                ? 'bg-blue-500 text-white'
                : 'bg-surface-tertiary text-text-secondary'
            }`}>
              {tier.toUpperCase()}
            </span>
          </div>

          {/* Features List */}
          <div className="grid grid-cols-2 gap-2 mt-4">
            {Object.entries(features).map(([feature, enabled]) => (
              <div
                key={feature}
                className={`flex items-center gap-2 text-xs ${
                  enabled ? 'text-text-primary' : 'text-text-tertiary'
                }`}
              >
                {enabled ? (
                  <Check className="w-3 h-3 text-green-500" />
                ) : (
                  <X className="w-3 h-3 text-text-disabled" />
                )}
                <span>{feature.replace(/([A-Z])/g, ' $1').trim()}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* License Key Input */}
      {!isEnterprise ? (
        <section>
          <h3 className="text-lg font-semibold text-text-primary mb-4">
            Upgrade to Enterprise
          </h3>
          <p className="text-sm text-text-secondary mb-4">
            Enter your Enterprise license key to unlock all features
          </p>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-text-secondary block mb-1">License Key</label>
              <input
                type="text"
                value={licenseInput}
                onChange={(e) => setLicenseInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleActivate()}
                placeholder="XXXX-XXXX-XXXX-XXXX"
                className="w-full px-3 py-2 text-sm bg-surface-secondary border border-surface-tertiary rounded text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono uppercase"
              />
            </div>

            {error && (
              <div className="text-xs text-red-500 bg-red-500 bg-opacity-10 px-3 py-2 rounded">
                {error}
              </div>
            )}

            <button
              onClick={handleActivate}
              disabled={validating || !licenseInput.trim()}
              className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-surface-tertiary disabled:text-text-tertiary text-white text-sm rounded transition-colors font-semibold flex items-center justify-center gap-2"
            >
              {validating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Validating...
                </>
              ) : (
                <>
                  <Key className="w-4 h-4" />
                  Activate License
                </>
              )}
            </button>

            <div className="text-center">
              <a
                href="https://virtualoffice.dev/pricing"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-500 hover:underline"
              >
                Don't have a license? Purchase Enterprise →
              </a>
            </div>

            <div className="bg-blue-500 bg-opacity-10 border border-blue-500 rounded-md p-3">
              <p className="text-xs text-text-secondary">
                <strong className="text-blue-500">Demo Keys:</strong> Try these for testing:
                <br />
                <code className="font-mono text-xs">DEMO-ENTERPRISE-2024</code>
              </p>
            </div>
          </div>
        </section>
      ) : (
        <section>
          <h3 className="text-lg font-semibold text-text-primary mb-4">
            License Management
          </h3>

          <div className="space-y-3">
            <div>
              <label className="text-xs text-text-secondary block mb-1">License Key</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={key || ''}
                  disabled
                  className="flex-1 px-3 py-2 text-sm bg-surface-tertiary border border-surface-tertiary rounded text-text-primary font-mono uppercase"
                />
                <button
                  onClick={() => navigator.clipboard.writeText(key || '')}
                  className="px-3 py-2 bg-surface-secondary hover:bg-surface-tertiary rounded text-xs text-text-secondary transition-colors"
                  title="Copy key"
                >
                  Copy
                </button>
              </div>
            </div>

            <button
              onClick={handleDeactivate}
              className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors font-semibold"
            >
              Deactivate License
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

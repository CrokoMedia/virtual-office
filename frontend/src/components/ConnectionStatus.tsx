import React from 'react';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Connecting to Virtual Office...',
}) => {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen bg-background"
      role="status"
      aria-live="polite"
    >
      <Loader2 className="w-12 h-12 text-agent-dev animate-spin mb-4" />
      <p className="text-lg text-text-primary">{message}</p>
      <p className="text-sm text-text-secondary mt-2">Please wait...</p>
    </div>
  );
};

interface ErrorStateProps {
  message?: string;
  error?: Error | null;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  message = 'Failed to connect to Virtual Office backend',
  error,
  onRetry,
}) => {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen bg-background px-4"
      role="alert"
      aria-live="assertive"
    >
      <div className="max-w-md w-full text-center">
        <AlertCircle className="w-16 h-16 text-status-error mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-text-primary mb-2">Connection Error</h2>
        <p className="text-text-secondary mb-4">{message}</p>

        {error && (
          <details className="mb-6 text-left">
            <summary className="text-sm text-text-tertiary cursor-pointer hover:text-text-secondary">
              Technical details
            </summary>
            <pre className="mt-2 p-3 bg-surface-secondary rounded text-xs text-text-secondary overflow-auto">
              {error.message || String(error)}
            </pre>
          </details>
        )}

        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-6 py-3 bg-agent-dev text-white rounded-md hover:brightness-110 transition-all duration-normal shadow-sm hover:shadow-md"
            type="button"
          >
            <RefreshCw className="w-4 h-4" />
            Retry Connection
          </button>
        )}

        <p className="mt-6 text-xs text-text-tertiary">
          Make sure the backend server is running on{' '}
          <code className="px-2 py-1 bg-surface-secondary rounded">localhost:3001</code>
        </p>
      </div>
    </div>
  );
};

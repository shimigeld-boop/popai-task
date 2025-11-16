import React, { useState, useEffect, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface FallbackProps {
  error: Error | null;
  resetError: () => void;
}

const DefaultFallback = ({ error, resetError }: FallbackProps) => (
  <div className="p-4 rounded-lg bg-red-50 border border-red-200">
    <div className="flex items-center mb-2">
      <span className="text-red-600 text-lg mr-2">⚠️</span>
      <h3 className="text-red-800 font-medium">Something went wrong</h3>
    </div>
    <p className="text-red-600 text-sm mb-3">
      {error?.message || 'An unexpected error occurred'}
    </p>
    <button
      onClick={resetError}
      className="px-4 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors text-sm"
    >
      Try again
    </button>
  </div>
);

export const ErrorBoundary = ({ children, fallback }: ErrorBoundaryProps): JSX.Element => {
  const [error, setError] = useState<Error | null>(null);

  const resetError = () => {
    setError(null);
    window.location.reload(); // Reload the page to reset the state
  };

  useEffect(() => {
    const handleError = (error: Error) => {
      console.error('Caught error:', error);
      setError(error);
    };

    const errorHandler = (event: ErrorEvent) => {
      event.preventDefault();
      handleError(event.error);
    };

    const rejectionHandler = (event: PromiseRejectionEvent) => {
      event.preventDefault();
      handleError(new Error(event.reason?.message || 'Promise rejection'));
    };

    window.addEventListener('error', errorHandler);
    window.addEventListener('unhandledrejection', rejectionHandler);

    return () => {
      window.removeEventListener('error', errorHandler);
      window.removeEventListener('unhandledrejection', rejectionHandler);
    };
  }, []);

  if (error) {
    if (fallback) {
      return <>{fallback}</>;
    }
    return <DefaultFallback error={error} resetError={resetError} />;
  }

  return <>{children}</>;
};
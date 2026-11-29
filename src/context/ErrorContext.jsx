import React, { createContext, useState, useEffect } from 'react';
import { setErrorCallback } from '../utils/errorHandler';
import ErrorPopup from '../components/common/ErrorPopup';

export const ErrorContext = createContext(null);

export const ErrorProvider = ({ children }) => {
  const [error, setError] = useState(null);

  useEffect(() => {
    setErrorCallback((err) => {
      setError(err);
    });
    return () => setErrorCallback(null);
  }, []);

  const clearError = () => {
    if (error && error.cancel) {
      error.cancel();
    }
    setError(null);
  };

  const handleRetry = async () => {
    if (error && error.retry) {
      const originalRetry = error.retry;
      // Temporarily set loading state on the error modal
      setError(prev => ({ ...prev, isRetrying: true }));
      try {
        const success = await originalRetry();
        if (success) {
          setError(null);
        }
      } catch (err) {
        setError(prev => ({ ...prev, isRetrying: false, message: 'Retry failed. Please check connection and try again.' }));
      }
    }
  };

  return (
    <ErrorContext.Provider value={{ error, setError, clearError, handleRetry }}>
      {children}
      {error && (
        <ErrorPopup
          title={error.title}
          message={error.message}
          isCritical={error.isCritical}
          isRetrying={error.isRetrying}
          onRetry={error.retry ? handleRetry : null}
          onClose={clearError}
        />
      )}
    </ErrorContext.Provider>
  );
};

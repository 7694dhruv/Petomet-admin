import React, { createContext, useState, useContext } from 'react';
import ErrorPopover from './ErrorPopover';

export const ValidationContext = createContext(null);

export const ValidationProvider = ({ children }) => {
  const [activeError, setActiveError] = useState(null); // { element, message }

  const showError = (element, message) => {
    if (!element) return;
    // Highlight element
    element.classList.add('border-rose-500', 'ring-rose-500', 'ring-1');
    element.focus();
    setActiveError({ element, message });
  };

  const hideError = (element) => {
    if (!element) return;
    element.classList.remove('border-rose-500', 'ring-rose-500', 'ring-1');
    setActiveError(prev => {
      if (prev && prev.element === element) {
        return null;
      }
      return prev;
    });
  };

  const clearAllErrors = () => {
    if (activeError?.element) {
      activeError.element.classList.remove('border-rose-500', 'ring-rose-500', 'ring-1');
    }
    setActiveError(null);
  };

  return (
    <ValidationContext.Provider value={{ activeError, showError, hideError, clearAllErrors }}>
      {children}
      {activeError && activeError.element && (
        <ErrorPopover
          targetElement={activeError.element}
          message={activeError.message}
          onClose={() => clearAllErrors()}
        />
      )}
    </ValidationContext.Provider>
  );
};

export const useValidation = () => {
  const context = useContext(ValidationContext);
  if (!context) {
    throw new Error('useValidation must be used within a ValidationProvider');
  }
  return context;
};

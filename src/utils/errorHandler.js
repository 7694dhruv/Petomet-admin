let errorCallback = null;
let sessionExpiryCallback = null;

export const setErrorCallback = (callback) => {
  errorCallback = callback;
};

export const setSessionExpiryCallback = (callback) => {
  sessionExpiryCallback = callback;
};

const getAdminIdFromToken = () => {
  try {
    const token = localStorage.getItem('adminToken');
    if (!token) return 'Guest';
    const payloadBase64 = token.split('.')[1];
    // Decodes base64 safely in browser environment
    const payloadDecoded = JSON.parse(atob(payloadBase64));
    return payloadDecoded.id || 'Unknown';
  } catch (e) {
    return 'Unknown';
  }
};

export const logErrorForDebugging = (message, endpoint, statusCode) => {
  const logData = {
    message,
    endpoint,
    statusCode: statusCode || 'NETWORK_ERROR',
    timestamp: new Date().toISOString(),
    adminId: getAdminIdFromToken(),
    userAgent: navigator.userAgent,
    language: navigator.language,
    platform: navigator.platform
  };

  console.error('[GLOBAL_ERROR_LOG]', logData);
};

export const triggerGlobalError = (errorInfo) => {
  logErrorForDebugging(errorInfo.message, errorInfo.url || 'N/A', errorInfo.status);
  if (errorCallback) {
    errorCallback(errorInfo);
  }
};

export const triggerSessionExpiry = () => {
  logErrorForDebugging('Session Expired', 'Session Verify/Refresh', 401);
  if (sessionExpiryCallback) {
    sessionExpiryCallback();
  }
};

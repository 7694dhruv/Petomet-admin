import { triggerGlobalError, triggerSessionExpiry } from './errorHandler';

const originalFetch = window.fetch;

// Lock and queue for handling concurrent token renewals
let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (cb) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

const getErrorTitle = (status) => {
  if (status === 401) return 'Session Expired';
  if (status === 403) return 'Permission Denied';
  if (status === 404) return 'Not Found';
  if (status === 409) return 'Conflict Error';
  if (status === 429) return 'Too Many Requests';
  if (status >= 500) return 'Server Error';
  return 'Something Went Wrong';
};

const getErrorMessage = (status, backendMessage) => {
  if (status === 401) {
    return 'Your session has expired. Please log in again.';
  }
  if (status === 403) {
    return 'You do not have permission to perform this action.';
  }
  if (status === 429) {
    return 'Too many requests. Please try again later.';
  }
  if (status >= 500) {
    return 'Something went wrong on the server. Please try again later.';
  }
  return backendMessage || 'An unexpected error occurred.';
};

const isRecoverable = (status) => {
  return status === 500 || status === 503;
};

const handleResponseErrors = async (response, url, options, resolve, reject) => {
  if (response.ok) {
    resolve(response);
    return true;
  }

  // Intercept 401 response and attempt silent refresh
  if (
    response.status === 401 &&
    typeof url === 'string' &&
    url.startsWith('/api/') &&
    !url.includes('/auth/login') &&
    !url.includes('/auth/verify-otp') &&
    !url.includes('/auth/resend-otp') &&
    !url.includes('/auth/forgot-password') &&
    !url.includes('/auth/reset-password') &&
    !url.includes('/auth/refresh')
  ) {
    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const refreshRes = await originalFetch('/api/admin/auth/refresh', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include'
        });

        if (refreshRes.ok) {
          const refreshData = await refreshRes.json();
          const newToken = refreshData.token;
          localStorage.setItem('adminToken', newToken);
          isRefreshing = false;
          onRefreshed(newToken);
        } else {
          isRefreshing = false;
          triggerSessionExpiry();
          triggerGlobalError({
            url,
            status: 401,
            title: 'Session Expired',
            message: 'Your session has expired. Please log in again.',
            isCritical: true,
            retry: null,
            cancel: () => resolve(response)
          });
          return false;
        }
      } catch (refreshErr) {
        isRefreshing = false;
        triggerSessionExpiry();
        triggerGlobalError({
          url,
          status: 401,
          title: 'Session Expired',
          message: 'Your session has expired. Please log in again.',
          isCritical: true,
          retry: null,
          cancel: () => resolve(response)
        });
        return false;
      }
    }

    return new Promise((resWait) => {
      subscribeTokenRefresh((newToken) => {
        if (options.headers instanceof Headers) {
          options.headers.set('Authorization', `Bearer ${newToken}`);
        } else {
          options.headers['Authorization'] = `Bearer ${newToken}`;
        }
        resWait(originalFetch(url, options).then(resolve).catch(reject));
      });
    });
  }

  // Parse error message payload
  let errorData = {};
  try {
    errorData = await response.clone().json();
  } catch (e) {}

  const errorMessage = errorData.message || response.statusText || 'Unexpected error occurred.';
  const isCritical = [403, 429, 500, 503].includes(response.status);

  triggerGlobalError({
    url,
    status: response.status,
    title: getErrorTitle(response.status),
    message: getErrorMessage(response.status, errorMessage),
    isCritical,
    retry: isRecoverable(response.status) ? async () => {
      const retryRes = await originalFetch(url, options);
      if (retryRes.ok) {
        resolve(retryRes);
        return true;
      }
      throw new Error('Retry failed');
    } : null,
    cancel: () => {
      resolve(response);
    }
  });

  return false;
};

window.fetch = async function (url, options = {}) {
  if (options.headers && !(options.headers instanceof Headers) && typeof options.headers === 'object') {
    options.headers = { ...options.headers };
  } else if (!options.headers) {
    options.headers = {};
  }

  const setHeader = (key, value) => {
    if (options.headers instanceof Headers) {
      options.headers.set(key, value);
    } else {
      options.headers[key] = value;
    }
  };

  const token = localStorage.getItem('adminToken');
  if (
    token &&
    typeof url === 'string' &&
    url.startsWith('/api/') &&
    !url.includes('/auth/login') &&
    !url.includes('/auth/verify-otp') &&
    !url.includes('/auth/resend-otp') &&
    !url.includes('/auth/forgot-password') &&
    !url.includes('/auth/reset-password')
  ) {
    setHeader('Authorization', `Bearer ${token}`);
  }

  if (typeof url === 'string' && url.startsWith('/api/')) {
    options.credentials = 'include';
  }

  try {
    const response = await originalFetch(url, options);
    return new Promise((resolve, reject) => {
      if (response.ok) {
        resolve(response);
      } else {
        handleResponseErrors(response, url, options, resolve, reject);
      }
    });
  } catch (error) {
    return new Promise((resolve, reject) => {
      triggerGlobalError({
        url: typeof url === 'string' ? url : 'unknown',
        status: null,
        title: 'Connection Lost',
        message: 'No internet connection. Please check your network and try again.',
        isCritical: true,
        retry: async () => {
          try {
            const retryRes = await originalFetch(url, options);
            if (retryRes.ok) {
              resolve(retryRes);
              return true;
            }
            await handleResponseErrors(retryRes, url, options, resolve, reject);
            return false;
          } catch (retryErr) {
            throw retryErr;
          }
        },
        cancel: () => {
          reject(error);
        }
      });
    });
  }
};


// Firebase configuration and accessor service
export const getFirebaseInstance = () => {
  return {
    app: window.__firebaseApp || null,
    analytics: window.__firebaseAnalytics || null
  };
};

export const logFirebaseEvent = (eventName, eventParams = {}) => {
  try {
    if (window.__firebaseAnalytics) {
      console.log([Firebase Analytics] :, eventParams);
    }
  } catch (err) {
    console.warn('Firebase log event error:', err);
  }
};

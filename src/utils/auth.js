const AUTH_STORAGE_KEY = "sero_auth";

export const getStoredAuth = () => {
  try {
    const rawValue = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return rawValue ? JSON.parse(rawValue) : null;
  } catch (error) {
    console.error("Impossible de lire la session locale.", error);
    return null;
  }
};

export const saveAuth = (payload) => {
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
};

export const clearAuth = () => {
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
};

export const getAccessToken = () => getStoredAuth()?.session?.accessToken ?? "";

export const isAuthenticated = () => Boolean(getAccessToken());

export const needsProfessionalOnboarding = (authPayload = getStoredAuth()) =>
  authPayload?.profile?.role === "professional" && !authPayload?.profile?.onboardingCompleted;

export const isProfessional = (authPayload = getStoredAuth()) =>
  authPayload?.profile?.role === "professional";

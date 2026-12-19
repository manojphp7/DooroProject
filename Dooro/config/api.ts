export const APP_CONFIG = {
  APP_NAME: "Dooro",
};

const API_BASE_URL = "https://britanniashopfronts.co.uk/api";
const API_WebSite = "https://britanniashopfronts.co.uk/";

export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  API_WebSite: API_WebSite,

  LOGIN: `${API_BASE_URL}/auth/login`,
  REGISTER: `${API_BASE_URL}/auth/register`,
  SOCIAL_LOGIN: `${API_BASE_URL}/auth/social-login`,
  LOGOUT: `${API_BASE_URL}/auth/logout`,
  DELETE_ACCOUNT: `${API_BASE_URL}/account`,

  FORGOT_PASSWORD: `${API_BASE_URL}/forgot-password`,
  RESET_PASSWORD: `${API_BASE_URL}/reset-password`,
  FAQ: `${API_BASE_URL}/faqs`,
  PLANS: `${API_BASE_URL}/plans`,
  ADD_SHOP: `${API_BASE_URL}/add-shop`,
  CREATE_POLICY: `${API_BASE_URL}/create-policy`,
  CREATE_PAYMENT: `${API_BASE_URL}/create-payment`,
  PAYMENT_SUCCESS: `${API_BASE_URL}/payment-success`,
  PAYMENT_FAILED: `${API_BASE_URL}/payment-failed`,
  MY_POLICIES: `${API_BASE_URL}/my-policies`,

  GET_CLAIMS: `${API_BASE_URL}/get-claims`,
  CREATE_CLAIM: `${API_BASE_URL}/create-claim`,

  CLAIM_DETAIL: `${API_BASE_URL}/claim-detail`,
  STRIPE: `${API_BASE_URL}/stripe-config`,
};

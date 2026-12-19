// Dev (npm run dev): VITE_API_URL from .env (e.g. http://127.0.0.1:8000/api)
// Production build: always the live API unless VITE_API_URL is set explicitly.
const LIVE_API = 'https://britanniashopfronts.co.uk/api';

export const API_URL = (
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://127.0.0.1:8000/api' : LIVE_API)
).replace(/\/+$/, '');

// Vite `base` is '/admin/' -> router basename '/admin'
export const ADMIN_BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

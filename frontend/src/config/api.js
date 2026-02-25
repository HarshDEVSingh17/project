/**
 * API Configuration
 * Use VITE_API_URL in .env for local overrides
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  'https://us-central1-yash-path-services.cloudfunctions.net/api';

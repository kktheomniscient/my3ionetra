const envApiUrl = (import.meta.env.VITE_API_URL || '').trim();

const runtimeHost = typeof window !== 'undefined' ? window.location.hostname : '';
const runtimeApiUrl = runtimeHost ? `http://${runtimeHost}:8000` : '';

const fallbackApiUrl = 'http://127.0.0.1:8000';

export const API_URL = envApiUrl || runtimeApiUrl || fallbackApiUrl;

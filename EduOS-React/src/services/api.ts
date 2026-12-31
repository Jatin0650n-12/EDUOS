const local = ['127.0.0.1','localhost'].includes(location.hostname);
export const api = import.meta.env.VITE_API_URL || (local ? 'http://127.0.0.1:5010' : 'https://backend-eduos.onrender.com');
export const ml = import.meta.env.VITE_ML_URL || (local ? 'http://127.0.0.1:5012' : 'https://eduos-ml.onrender.com');

export function accountHeaders() {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Sign in to continue.');
  return {Authorization:'Bearer ' + token};
}

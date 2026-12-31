import type { LoginModel, LoginResponse, RegisterModel } from '../types/models';

import { api } from './api';
const API_URL = api + '/api/auth';

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    return body?.message || fallback;
  } catch {
    return fallback;
  }
}

export const authService = {
  async register(data: RegisterModel): Promise<RegisterModel> {
    const res = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Registration failed'));
    }
    const result = await res.json();
    if (result.success !== true) throw new Error(result.message || 'Registration failed');
    return result;
  },

  async login(credentials: LoginModel): Promise<LoginResponse> {
    const base = API_URL;
    const res = await fetch(`${base}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Login failed'));
    }
    return res.json();
  },
};

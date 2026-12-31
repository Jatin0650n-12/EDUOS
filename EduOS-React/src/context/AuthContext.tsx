import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import type { LoginModel, RegisterModel } from '../types/models';

import { quizSession } from '../services/quizSession';

import { api } from '../services/api';

const TOKEN_KEY = 'auth_token';
const EXPIRY_KEY = 'auth_token_expiry';

interface AuthContextValue {
  checking: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginModel) => Promise<void>;
  register: (data: RegisterModel) => Promise<RegisterModel>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const logoutTimerRef = useRef<number | undefined>(undefined);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checking,setChecking] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  const clearSession = useCallback(() => {
    if (localStorage.getItem(TOKEN_KEY)) quizSession.reset();
    setIsAuthenticated(false);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EXPIRY_KEY);
    if (logoutTimerRef.current !== undefined) {
      window.clearTimeout(logoutTimerRef.current);
      logoutTimerRef.current = undefined;
    }
  }, []);

  const startAutoLogoutTimer = useCallback(
    (seconds: number) => {
      if (logoutTimerRef.current !== undefined) {
        window.clearTimeout(logoutTimerRef.current);
      }
      const ms = Math.max(0, seconds * 1000);
      logoutTimerRef.current = window.setTimeout(() => {
        clearSession();
        navigate('/login');
      }, ms);
    },
    [clearSession, navigate]
  );

  // Auto-login & session expiry check on mount
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const remaining = Number(localStorage.getItem(EXPIRY_KEY)) - Date.now();
    if (!token || !(remaining > 0)) {
      if (token) clearSession();
      setChecking(false);
      return;
    }
    let active = true;
    fetch(api+'/api/session', {headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(8000)})
      .then(async response => {
        const valid = response.ok && (await response.json()).signedIn === true;
        if (!active || localStorage.getItem(TOKEN_KEY) !== token) return;
        if (valid) {
          setIsAuthenticated(true);
          startAutoLogoutTimer((Number(localStorage.getItem(EXPIRY_KEY))-Date.now())/1000);
        } else if (response.status === 401) clearSession();
      }).catch(() => { /* Fail closed if the account service is offline. */ })
      .finally(() => { if (active) setChecking(false); });
    return () => {
      active = false;
      if (logoutTimerRef.current !== undefined) window.clearTimeout(logoutTimerRef.current);
    };
  }, [clearSession, startAutoLogoutTimer]);

  const login = useCallback(
    async (credentials: LoginModel) => {
      const res = await authService.login(credentials);
      const accessToken = res.data;
      const expiresIn = res.expiresIn ?? 3600;
      const expiryTs = Date.now() + expiresIn * 1000;
      quizSession.reset();
      localStorage.setItem(TOKEN_KEY, accessToken);
      localStorage.setItem(EXPIRY_KEY, String(expiryTs));
      setIsAuthenticated(true);
      startAutoLogoutTimer(expiresIn);
    },
    [startAutoLogoutTimer]
  );

  const register = useCallback(async (data: RegisterModel) => {
    return authService.register(data);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    navigate('/login');
  }, [clearSession, navigate]);

  return (
    <AuthContext.Provider value={{ checking, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

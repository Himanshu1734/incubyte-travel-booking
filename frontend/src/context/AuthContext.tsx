import { createContext, type ReactNode, useCallback, useContext, useState } from 'react';
import { ApiError, getCurrentUser, loginUser, registerUser } from '../api/authApi.ts';
import type { AuthUser, LoginPayload, RegisterPayload } from '../types/auth.ts';

export interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionMessage: string | null;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  refreshSession: () => Promise<boolean>;
  clearSessionMessage: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  // In-memory access token storage: avoids XSS token theft via localStorage
  // and ensures passwords are never persisted in browser storage.
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionMessage, setSessionMessage] = useState<string | null>(null);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage(null);
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    setIsLoading(true);
    setSessionMessage(null);
    try {
      const result = await loginUser(payload);
      setToken(result.token);
      setUser(result.user);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    setIsLoading(true);
    setSessionMessage(null);
    try {
      await registerUser(payload);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshSession = useCallback(async (): Promise<boolean> => {
    if (!token) {
      return false;
    }

    setIsLoading(true);
    try {
      const result = await getCurrentUser(token);
      setUser(result.user);
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setToken(null);
        setUser(null);
        setSessionMessage('Your session has expired or is invalid. Please sign in again.');
        return false;
      }
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isLoading,
        sessionMessage,
        login,
        register,
        logout,
        refreshSession,
        clearSessionMessage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}

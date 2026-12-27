import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { configureApiClient } from '@/services/api';
import { loadSavedServer, loadSession, saveSession } from '@/storage/secure';
import type { Session } from '@/types';

interface AuthContextValue {
  session: Session | null;
  isReady: boolean;
  savedServer: string;
  setSessionAndPersist: (s: Session | null) => Promise<void>;
  recheckConnection: () => Promise<{ ok: boolean; message: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [savedServer, setSavedServer] = useState('');

  useEffect(() => {
    (async () => {
      const [s, srv] = await Promise.all([loadSession(), loadSavedServer()]);
      if (s) {
        setSession(s);
        if (s.mode === 'online') {
          configureApiClient(s.serverUrl, s.token);
          try {
            const me = await axios.get(`${s.serverUrl.replace(/\/+$/, '')}/api/v1/auth/me`, {
              headers: { Authorization: `Bearer ${s.token}` },
              timeout: 4000,
            });
            if (me.data?.fullName) {
              const refreshed = { ...s, fullName: me.data.fullName };
              setSession(refreshed);
              await saveSession(refreshed);
            }
          } catch {
            // Keep cached session if offline
          }
        }
      }
      setSavedServer(srv);
      setIsReady(true);
    })();
  }, []);

  const setSessionAndPersist = async (s: Session | null) => {
    setSession(s);
    if (s?.mode === 'online') {
      configureApiClient(s.serverUrl, s.token);
    }
    if (s?.serverUrl) {
      setSavedServer(s.serverUrl);
    }
    await saveSession(s);
  };

  const recheckConnection = async (): Promise<{ ok: boolean; message: string }> => {
    if (!session) return { ok: false, message: 'Chưa đăng nhập' };
    if (session.serverUrl === 'https://demo-api.local') {
      return { ok: false, message: 'Đang ở chế độ Demo Offline (demo-api.local)' };
    }
    try {
      await axios.get(`${session.serverUrl.replace(/\/+$/, '')}/health`, { timeout: 4000 });
      const updated: Session = { ...session, mode: 'online' };
      await setSessionAndPersist(updated);
      return { ok: true, message: 'Kết nối Backend Online thành công!' };
    } catch {
      const updated: Session = { ...session, mode: 'demo' };
      await setSessionAndPersist(updated);
      return { ok: false, message: 'Không kết nối được server — đã chuyển Demo Offline' };
    }
  };

  const logout = async () => {
    await setSessionAndPersist(null);
  };

  return (
    <AuthContext.Provider
      value={{ session, isReady, savedServer, setSessionAndPersist, recheckConnection, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

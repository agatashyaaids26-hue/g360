import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '@/services/authService';
import { dataService } from '@/services/dataService';
import type { AuthSession, Growth360StoreState } from '@/types/growth360';

interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface Growth360ContextValue {
  session: AuthSession | null;
  authLoading: boolean;
  store: Growth360StoreState;
  setSession: (session: AuthSession | null) => void;
  setStore: (state: Growth360StoreState) => void;
  refreshStore: () => void;
  resetDemoData: () => void;
  logout: () => Promise<void>;
  notify: (text: string, type?: ToastMessage['type']) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
}

const Growth360Context = createContext<Growth360ContextValue | null>(null);

export const Growth360Provider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AuthSession | null>(() => authService.getSavedSession());
  const [authLoading, setAuthLoading] = useState(true);
  const [store, setStore] = useState<Growth360StoreState>(() => dataService.loadStore());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    let mounted = true;
    authService
      .restoreSupabaseSession()
      .then((restored) => {
        if (mounted && restored) {
          setSession(restored);
        }
      })
      .finally(() => {
        if (mounted) setAuthLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const refreshStore = () => {
    setStore(dataService.loadStore());
  };

  const resetDemoData = () => {
    const fresh = dataService.resetDemoStore();
    setStore(fresh);
    notify('Fictional 70-student classroom dataset reset to defaults.', 'info');
  };

  const logout = async () => {
    await authService.signOut();
    setSession(null);
    notify('You have been signed out securely.', 'info');
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const notify = (text: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    setToasts((prev) => [...prev, { id, type, text }]);
    window.setTimeout(() => {
      dismissToast(id);
    }, 4200);
  };

  return (
    <Growth360Context.Provider
      value={{
        session,
        authLoading,
        store,
        setSession,
        setStore,
        refreshStore,
        resetDemoData,
        logout,
        notify,
        toasts,
        dismissToast,
      }}
    >
      {children}
      {/* Floating Toast Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            onClick={() => dismissToast(t.id)}
            className={`pointer-events-auto cursor-pointer rounded-xl px-4 py-3 text-sm font-medium shadow-lg border backdrop-blur-xl transition-all ${
              t.type === 'success'
                ? 'bg-emerald-50/95 border-emerald-300 text-emerald-900'
                : t.type === 'error'
                  ? 'bg-rose-50/95 border-rose-300 text-rose-900'
                  : 'bg-white/95 border-blue-200 text-slate-800'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </Growth360Context.Provider>
  );
};

export function useGrowth360(): Growth360ContextValue {
  const ctx = useContext(Growth360Context);
  if (!ctx) {
    throw new Error('useGrowth360 must be used within Growth360Provider');
  }
  return ctx;
}

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);
const LOGOUT_FLAG = 'hs_logged_out';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = useCallback(async () => {
    try {
      setHealth(await api.getHealth());
    } catch {
      setHealth(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrapSession() {
      await fetchHealth();
      const existingToken = getStoredToken();
      const loggedOut = localStorage.getItem(LOGOUT_FLAG) === 'true';

      try {
        if (existingToken) {
          const { user: profile } = await api.getMe();
          if (active) setUser(profile);
        } else if (!loggedOut) {
          const { token, user: demoUser } = await api.demoLogin();
          setStoredToken(token);
          if (active) setUser(demoUser);
        }
      } catch {
        setStoredToken(null);
        if (!loggedOut) {
          try {
            const { token, user: demoUser } = await api.demoLogin();
            setStoredToken(token);
            if (active) setUser(demoUser);
          } catch {
            if (active) setUser(null);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    bootstrapSession();
    return () => {
      active = false;
    };
  }, [fetchHealth]);

  const login = async (credentials) => {
    const { token, user: profile } = await api.login(credentials);
    localStorage.removeItem(LOGOUT_FLAG);
    setStoredToken(token);
    setUser(profile);
    return profile;
  };

  const register = async (payload) => {
    const { token, user: profile } = await api.register(payload);
    localStorage.removeItem(LOGOUT_FLAG);
    setStoredToken(token);
    setUser(profile);
    return profile;
  };

  const loginDemo = async () => {
    const { token, user: profile } = await api.demoLogin();
    localStorage.removeItem(LOGOUT_FLAG);
    setStoredToken(token);
    setUser(profile);
    return profile;
  };

  const logout = () => {
    localStorage.setItem(LOGOUT_FLAG, 'true');
    setStoredToken(null);
    setUser(null);
  };

  const refreshProfile = async () => {
    const { user: profile } = await api.getMe();
    setUser(profile);
    return profile;
  };

  return (
    <AuthContext.Provider value={{ user, setUser, health, loading, login, register, loginDemo, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
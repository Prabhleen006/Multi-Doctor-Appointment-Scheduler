import { createContext, useCallback, useEffect, useState } from 'react';
import { authApi, clearStoredSession, setStoredToken } from '../services/api';

export const AuthContext = createContext(null);

export function getDashboardPathForRole(role) {
  if (role === 'doctor') return '/doctor-dashboard';
  if (role === 'admin') return '/admin-dashboard';
  return '/patient-dashboard';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem('currentUser');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [doctorProfile, setDoctorProfile] = useState(() => {
    try {
      const saved = sessionStorage.getItem('doctorProfile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await authApi.getMe();
      if (res?.user) {
        setUser(res.user);
        sessionStorage.setItem('currentUser', JSON.stringify(res.user));
      }
      if (res?.doctor) {
        setDoctorProfile(res.doctor);
        sessionStorage.setItem('doctorProfile', JSON.stringify(res.doctor));
      } else {
        setDoctorProfile(null);
        sessionStorage.removeItem('doctorProfile');
      }
      return res;
    } catch {
      setUser(null);
      setDoctorProfile(null);
      clearStoredSession();
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await refreshUser();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshUser]);

  const login = useCallback(async (email, password, role) => {
    const res = await authApi.login(email, password, role);
    if (res.token) {
      setStoredToken(res.token);
    }
    if (res.user) {
      setUser(res.user);
      sessionStorage.setItem('currentUser', JSON.stringify(res.user));
    }
    if (res.doctor) {
      setDoctorProfile(res.doctor);
      sessionStorage.setItem('doctorProfile', JSON.stringify(res.doctor));
    } else {
      setDoctorProfile(null);
      sessionStorage.removeItem('doctorProfile');
    }
    return res;
  }, []);

  const signup = useCallback(async (userData) => {
    return authApi.signup(userData);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors on logout and always clear local session
    } finally {
      setUser(null);
      setDoctorProfile(null);
      clearStoredSession();
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        doctorProfile,
        loading,
        isAuthenticated: Boolean(user),
        login,
        signup,
        logout,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

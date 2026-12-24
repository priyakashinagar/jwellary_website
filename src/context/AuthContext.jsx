import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "@/services/authService";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // Restore the session from the httpOnly cookie
  useEffect(() => {
    authService.profile()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, []);

  const login = useCallback(async (email, password) => {
    const r = await authService.login(email, password);
    setUser(r.user);
    return r.user;
  }, []);

  const verifyOtp = useCallback(async (email, otp) => {
    const r = await authService.verifyOtp(email, otp);
    if (r.user) setUser(r.user);
    return r;
  }, []);

  const logout = useCallback(async () => {
    try { await authService.logout(); } finally { setUser(null); }
  }, []);

  const updateProfile = useCallback(async data => {
    const updated = await authService.updateProfile(data);
    setUser(updated);
    return updated;
  }, []);

  const value = useMemo(() => ({
    user, ready, isLoggedIn: !!user,
    login, verifyOtp, logout, updateProfile,
    register: authService.register,
    resendOtp: authService.resendOtp,
    forgotPassword: authService.forgotPassword,
    resetPassword: authService.resetPassword,
    changePassword: authService.changePassword
  }), [user, ready, login, verifyOtp, logout, updateProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

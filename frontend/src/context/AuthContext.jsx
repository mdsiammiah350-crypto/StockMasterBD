import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";
import { api, setApiToken } from "../services/api";
const AuthContext = createContext(void 0);
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const refreshStatus = useCallback(async () => {
    const res = await api.get("/auth/status");
    const next = {
      needsAdminSetup: res.data.needsAdminSetup,
      allowStaffRegistration: res.data.allowStaffRegistration,
      dbMode: res.data.dbMode,
      companyName: res.data.companyName || "StockMasterBD",
      currencyCode: res.data.currencyCode || "BDT",
      currencySymbol: res.data.currencySymbol || "\u09F3"
    };
    setStatus(next);
    return next;
  }, []);
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await refreshStatus();
        try {
          const meRes = await api.get("/auth/me");
          if (mounted && meRes.data.user) {
            setUser(meRes.data.user);
          }
        } catch {
          if (mounted) setUser(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [refreshStatus]);
  const login = useCallback(async (email, password) => {
    const res = await api.post("/auth/login", {
      email,
      password
    });
    setApiToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }, []);
  const setupAdmin = useCallback(
    async (payload) => {
      const res = await api.post(
        "/auth/setup-admin",
        payload
      );
      setApiToken(res.data.token);
      setUser(res.data.user);
      await refreshStatus();
      return res.data.user;
    },
    [refreshStatus]
  );
  const register = useCallback(
    async (payload) => {
      const res = await api.post(
        "/auth/register",
        payload
      );
      setApiToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    },
    []
  );
  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setApiToken(null);
      setUser(null);
    }
  }, []);
  const updateLocalUser = useCallback((updated) => {
    setUser(updated);
  }, []);
  return <AuthContext.Provider
    value={{
      user,
      loading,
      status,
      refreshStatus,
      login,
      setupAdmin,
      register,
      logout,
      updateLocalUser
    }}
  >
      {children}
    </AuthContext.Provider>;
}
function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
export {
  AuthProvider,
  useAuth
};

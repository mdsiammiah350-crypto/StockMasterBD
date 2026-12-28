import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";
import { api } from "../services/api";
import { useAuth } from "./AuthContext";
const DEFAULT_SETTINGS = {
  companyName: "StockMasterBD",
  currencyCode: "BDT",
  currencySymbol: "\u09F3",
  defaultLowStockThreshold: 8,
  companyEmail: "",
  companyPhone: "",
  companyAddress: "",
  invoicePrefixSale: "SAL",
  invoicePrefixPurchase: "PUR",
  allowStaffRegistration: true
};
const SettingsContext = createContext(void 0);
function SettingsProvider({ children }) {
  const { user, status } = useAuth();
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  useEffect(() => {
    if (status) {
      setSettings((prev) => ({
        ...prev,
        companyName: status.companyName || prev.companyName,
        currencyCode: status.currencyCode || prev.currencyCode,
        currencySymbol: status.currencySymbol || prev.currencySymbol,
        allowStaffRegistration: status.allowStaffRegistration,
        dbMode: status.dbMode
      }));
    }
  }, [status]);
  const refreshSettings = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get("/settings");
      if (res.data.data) setSettings(res.data.data);
    } catch {
    }
  }, [user]);
  useEffect(() => {
    if (user) {
      void refreshSettings();
    }
  }, [user, refreshSettings]);
  return <SettingsContext.Provider value={{ settings, refreshSettings, setSettings }}>
      {children}
    </SettingsContext.Provider>;
}
function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}
export {
  SettingsProvider,
  useSettings
};

import React, { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Check, X } from "lucide-react";
import { useSmoothScroll } from "../hooks/useSmoothScroll";
import { useBloom } from "../context/BloomContext";
import { SiteHeader } from "../components/layout/SiteHeader";
import { SiteFooter } from "../components/layout/SiteFooter";
import { ShoppingBagDrawer } from "../components/layout/ShoppingBagDrawer";

export const MainLayout: React.FC = () => {
  useSmoothScroll();
  const { toastMessage } = useBloom();
  const { pathname } = useLocation();
  const hideFooter = pathname === "/bouquet-studio";
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", onQuotaExceeded);
    return () => window.removeEventListener("gmp-quota-exceeded", onQuotaExceeded);
  }, []);

  return (
    <div className="app-shell">
      {mapsQuotaExceeded && (
        <div className="gmp-quota-banner" role="alert">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{" "}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
            >
              maps developer site
            </a>{" "}
            for instructions to update your account.
          </span>
          <button
            type="button"
            className="gmp-quota-dismiss"
            onClick={() => setMapsQuotaExceeded(false)}
            aria-label="Dismiss notice"
          >
            <X size={14} />
          </button>
        </div>
      )}
      <SiteHeader />
      <main className="app-main">
        <Outlet />
      </main>
      {!hideFooter && <SiteFooter />}
      <ShoppingBagDrawer />
      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          <Check size={15} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

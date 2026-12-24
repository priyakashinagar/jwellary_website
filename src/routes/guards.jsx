import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Spinner } from "@/components/common";
import { useAuth } from "@/context";

/** Only for logged-in customers; others are sent to /login and brought back afterwards. */
export function ProtectedRoute() {
  const { isLoggedIn, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <div className="page-loading"><Spinner /></div>;
  if (!isLoggedIn) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }
  return <Outlet />;
}

/** Login / register pages: logged-in customers skip straight to where they were going. */
export function GuestRoute() {
  const { isLoggedIn, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <div className="page-loading"><Spinner /></div>;
  if (isLoggedIn) {
    const redirect = new URLSearchParams(location.search).get("redirect");
    return <Navigate to={redirect?.startsWith("/") ? redirect : "/account"} replace />;
  }
  return <Outlet />;
}

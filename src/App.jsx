import { BrowserRouter } from "react-router-dom";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { AuthProvider, SettingsProvider, ShopProvider, UIProvider } from "@/context";
import AppRoutes from "@/routes/AppRoutes";

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <UIProvider>
          <SettingsProvider>
            <AuthProvider>
              <ShopProvider>
                <AppRoutes />
              </ShopProvider>
            </AuthProvider>
          </SettingsProvider>
        </UIProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

import { BrowserRouter } from "react-router-dom";
import { AuthProvider, SettingsProvider, ShopProvider, UIProvider } from "@/context";
import AppRoutes from "@/routes/AppRoutes";

export default function App() {
  return (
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
  );
}

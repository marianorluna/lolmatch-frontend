import { useState, useEffect } from "react";
import { Toaster } from "./components/ui/sonner";
import { SplashScreen } from "./pages/SplashScreen.jsx";
import { MainRoutes } from "./routes/mainRoutes.jsx";
import { useAppBootstrap } from "./hooks/useAppBootstrap.js";

function App() {
  const [splashLoader, setSplashLoader] = useState(() => {
    //desactivar splash screen durante tests de Cypress
    if (window.Cypress || import.meta.env.VITE_DISABLE_SPLASH === "true") {
      return false;
    }
    return sessionStorage.getItem("splashShown") !== "open";
  });

  const { isReady, progress, message, error, retry } = useAppBootstrap({
    enabled: splashLoader,
  });

  useEffect(() => {
    if (splashLoader && isReady) {
      sessionStorage.setItem("splashShown", "open");
      setSplashLoader(false);
    }
  }, [splashLoader, isReady]);

  return (
    <>
      {/* si ya se ha mostrado, no vuelve a mostrarlo si recagamos */}
      {splashLoader ? (
        <SplashScreen
          progress={progress}
          message={message}
          error={error}
          onRetry={retry}
        />
      ) : (
        <MainRoutes />
      )}
      {/* este componente permite mostrar los toasts */}
      <Toaster />
    </>
  );
}

export default App;

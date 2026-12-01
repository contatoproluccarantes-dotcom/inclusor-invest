import React, { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileNav from "@/components/mobile/MobileNav";
import { PreviewProvider } from "@/lib/previewContext";
import PreviewToggle from "@/components/admin/PreviewToggle";
import { TabStackProvider } from "@/lib/tabStackContext";
import SplashScreen from "@/components/mobile/SplashScreen";
import WelcomeScreen from "@/components/mobile/WelcomeScreen";
import { AnimatePresence } from "framer-motion";

const routeToActive = {
  "/": "home",
  "/chat": "chat",
  "/carteira": "carteira",
  "/descobrir": "descobrir",
  "/impacto": "impacto",
};

export default function AppLayout() {
  const location = useLocation();
  const active = routeToActive[location.pathname] || "home";
  const [showSplash, setShowSplash] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    const isMobile = window.innerWidth < 1024;
    const welcomeShown = sessionStorage.getItem("inclusor_welcome_shown");
    if (!isMobile) {
      setShowSplash(false);
      setShowWelcome(false);
    } else if (welcomeShown) {
      setShowSplash(false);
    }
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
    const welcomeShown = sessionStorage.getItem("inclusor_welcome_shown");
    if (!welcomeShown) {
      setShowWelcome(true);
    }
  };

  const handleWelcomeContinue = () => {
    sessionStorage.setItem("inclusor_welcome_shown", "true");
    setShowWelcome(false);
  };

  return (
    <PreviewProvider>
      <TabStackProvider>
      <div className="flex min-h-screen bg-[#F5F5F5] dark:bg-mBg no-overscroll">
        <Sidebar />
        <main className="flex-1 flex flex-col p-5 lg:p-8 pb-28 lg:pb-8 overflow-x-hidden safe-top">
          <Outlet />
        </main>
        <MobileNav active={active} />
        <PreviewToggle />

        <AnimatePresence>
          {showSplash && <SplashScreen key="splash" onComplete={handleSplashComplete} />}
        </AnimatePresence>
        <AnimatePresence>
          {showWelcome && <WelcomeScreen key="welcome" onContinue={handleWelcomeContinue} />}
        </AnimatePresence>
      </div>
      </TabStackProvider>
    </PreviewProvider>
  );
}
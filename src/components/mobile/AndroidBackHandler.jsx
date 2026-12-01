import { useEffect } from "react";

const ROOT_TABS = ["/", "/chat", "/carteira", "/descobrir"];

export default function AndroidBackHandler() {
  useEffect(() => {
    const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (!isTouchDevice) return;

    window.history.pushState({ appGuard: true }, "");

    const handlePopState = () => {
      const currentPath = window.location.pathname;
      if (ROOT_TABS.includes(currentPath)) {
        window.history.pushState({ appGuard: true }, "");
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  return null;
}
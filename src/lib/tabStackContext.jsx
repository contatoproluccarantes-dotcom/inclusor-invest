import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const TabStackContext = createContext(null);

export const TAB_ROOTS = {
  home: "/",
  chat: "/chat",
  carteira: "/carteira",
  descobrir: "/descobrir",
  impacto: "/impacto",
};

const PATH_TO_TAB = {
  "/": "home",
  "/chat": "chat",
  "/carteira": "carteira",
  "/descobrir": "descobrir",
  "/impacto": "impacto",
};

export function TabStackProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const initialTab = PATH_TO_TAB[location.pathname] || "home";
  const [activeTab, setActiveTab] = useState(initialTab);
  const [tabPaths, setTabPaths] = useState({ ...TAB_ROOTS });

  useEffect(() => {
    setTabPaths((prev) => ({ ...prev, [activeTab]: location.pathname }));
  }, [location.pathname, activeTab]);

  const handleTabTap = useCallback((tabKey) => {
    if (tabKey === activeTab) {
      const root = TAB_ROOTS[tabKey];
      setTabPaths((prev) => ({ ...prev, [tabKey]: root }));
      navigate(root);
    } else {
      setActiveTab(tabKey);
      navigate(tabPaths[tabKey] || TAB_ROOTS[tabKey]);
    }
  }, [activeTab, tabPaths, navigate]);

  return (
    <TabStackContext.Provider value={{ activeTab, handleTabTap, tabPaths }}>
      {children}
    </TabStackContext.Provider>
  );
}

export function useTabStack() {
  const ctx = useContext(TabStackContext);
  if (!ctx) throw new Error("useTabStack must be used within TabStackProvider");
  return ctx;
}
import React, { useState, useCallback, createContext, useContext } from "react";
import { getPreviewMode, setPreviewMode as savePreviewMode } from "@/lib/dashboardPreview";

const PreviewContext = createContext({ previewMode: "auto", setPreviewMode: () => {} });

export function PreviewProvider({ children }) {
  const [previewMode, setMode] = useState(() => getPreviewMode());
  const setPreviewMode = useCallback((mode) => {
    setMode(mode);
    savePreviewMode(mode);
  }, []);
  return (
    <PreviewContext.Provider value={{ previewMode, setPreviewMode }}>
      {children}
    </PreviewContext.Provider>
  );
}

export function usePreviewMode() {
  return useContext(PreviewContext);
}
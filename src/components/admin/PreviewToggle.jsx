import React, { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { usePreviewMode } from "@/lib/previewContext";
import { Eye, X } from "lucide-react";

export default function PreviewToggle() {
  const { user } = useAuth();
  const { previewMode, setPreviewMode } = usePreviewMode();
  const [open, setOpen] = useState(false);

  if (user?.role !== "admin") return null;

  const btnClass = (mode) =>
    `px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
      previewMode === mode ? "bg-black dark:bg-mGreen text-white dark:text-onAccent" : "text-mTextMuted"
    }`;

  const position = "fixed bottom-24 lg:bottom-8 right-4 z-50";

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className={`${position} w-9 h-9 rounded-full bg-mCard border border-mBorder shadow-lg flex items-center justify-center opacity-40 hover:opacity-100 transition-opacity`}
        title="Modo de visualização"
      >
        <Eye size={15} className="text-mTextMuted" />
      </button>
    );
  }

  return (
    <div className={`${position} flex items-center gap-1 bg-mCard border border-mBorder rounded-full p-1 shadow-lg`}>
      <button onClick={() => setOpen(false)} className="ml-1 mr-0.5 p-1 rounded-full hover:bg-mInput transition-colors" title="Minimizar">
        <X size={13} className="text-mTextMuted" />
      </button>
      <button onClick={() => setPreviewMode("onboarding")} className={btnClass("onboarding")}>Novos</button>
      <button onClick={() => setPreviewMode("auto")} className={btnClass("auto")}>Auto</button>
      <button onClick={() => setPreviewMode("established")} className={btnClass("established")}>Estabelecidos</button>
    </div>
  );
}
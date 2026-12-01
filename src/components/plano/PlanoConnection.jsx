import React, { useState } from "react";
import { RefreshCw, CheckCircle2, Link2, Plus } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export default function PlanoConnection() {
  const { t } = useTranslation();
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(t("há 2 horas"));

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      setLastSync(t("agora mesmo"));
    }, 2000);
  };

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6 mb-6">
      <h2 className="text-lg font-bold font-heading text-mText mb-1">{t("Corretoras e bancos")}</h2>
      <p className="text-xs text-mTextMuted mb-5">{t("Conecte suas contas para sincronização automática")}</p>

      <div className="flex items-center justify-between flex-wrap gap-4 p-4 rounded-2xl bg-mInput/50 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-mCard flex items-center justify-center">
            <Link2 size={18} className="text-mTextMuted" />
          </div>
          <div>
            <p className="text-sm font-bold font-heading text-mText">{t("BTG Pactual")}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <CheckCircle2 size={12} className="text-green-500" />
              <p className="text-xs text-mTextMuted">{t("Conectada")} · {lastSync}</p>
            </div>
          </div>
        </div>
        <button onClick={handleSync} disabled={syncing} className="flex items-center gap-2 px-3 py-2 rounded-full bg-mCard text-mText text-xs font-medium hover:bg-mBorder/30 transition-colors disabled:opacity-50">
          <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
          {syncing ? t("Sincronizando...") : t("Sincronizar")}
        </button>
      </div>

      <button className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl border border-dashed border-mBorder text-sm font-medium text-mTextMuted hover:bg-mInput/50 transition-colors">
        <Plus size={16} />
        {t("Adicionar nova conta")}
      </button>
    </div>
  );
}
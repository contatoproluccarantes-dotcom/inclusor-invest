import React, { useState } from "react";
import { RefreshCw, CheckCircle2, Link2 } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export default function SyncStatus() {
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
    <div className="bg-mCard rounded-3xl border border-mBorder p-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-mInput flex items-center justify-center">
            <Link2 size={18} className="text-mTextMuted" />
          </div>
          <div>
            <p className="text-sm font-bold font-heading text-mText">{t("Conexão com corretora")}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <CheckCircle2 size={14} className="text-green-500" />
              <p className="text-xs text-mTextMuted">{t("Conectada")} · {t("Última atualização:")} {lastSync}</p>
            </div>
          </div>
        </div>
        <button
          onClick={handleSync}
          disabled={syncing}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-mInput text-mText text-sm font-medium hover:bg-mBorder/30 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={16} className={syncing ? "animate-spin" : ""} />
          {syncing ? t("Sincronizando...") : t("Sincronizar agora")}
        </button>
      </div>
    </div>
  );
}
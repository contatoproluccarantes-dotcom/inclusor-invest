import React from "react";
import { TrendingUp, Briefcase, Users, ShieldCheck, AlertTriangle, CheckCircle, Activity } from "lucide-react";
import { useImpactUpdates } from "@/hooks/useImpactUpdates";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const confidenceConfig = {
  verificada: { label: "Verificada", color: "text-green-600 dark:text-green-400", bg: "bg-green-100 dark:bg-green-900/30", icon: CheckCircle },
  estimada: { label: "Estimada", color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-100 dark:bg-blue-900/30", icon: Activity },
  projetada: { label: "Projetada", color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-100 dark:bg-purple-900/30", icon: TrendingUp },
  insuficiente: { label: "Insuficiente", color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-100 dark:bg-orange-900/30", icon: AlertTriangle }
};

export default function ImpactMetrics({ user, portfolio }) {
  const { t } = useTranslation();
  const { latestPayload, lastUpdate, isLive } = useImpactUpdates(user?.id);

  const metrics = latestPayload?.metrics || {};
  const confidenceLevel = latestPayload?.payload_data?.confidence_level || "estimada";
  const conf = confidenceConfig[confidenceLevel] || confidenceConfig.estimada;
  const ConfIcon = conf.icon;

  const fmtCurrency = (v) => (v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
  const fmtNum = (v) => (v || 0).toLocaleString("pt-BR");

  const impactMetrics = [
    { label: t("Valor direcionado"), value: fmtCurrency(metrics.total_invested || portfolio?.total_invested), icon: TrendingUp },
    { label: t("Empregos inclusivos"), value: fmtNum(metrics.inclusive_jobs), icon: Briefcase },
    { label: t("Pessoas impactadas"), value: fmtNum(metrics.people_impacted), icon: Users },
    { label: t("Empresas apoiadas"), value: fmtNum(metrics.companies_supported), icon: ShieldCheck }
  ];

  return (
    <div className="bg-white dark:bg-mCard rounded-3xl p-5 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-bold text-base text-black dark:text-mText">{t("O bem que seu dinheiro faz")}</h3>
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${isLive ? "bg-green-500 animate-pulse" : "bg-gray-400"}`} />
          <span className="text-xs text-mTextMuted">{isLive ? t("Tempo real") : t("Aguardando")}</span>
        </div>
      </div>

      {lastUpdate && (
        <p className="text-xs text-mTextMuted mb-4">{t("Última atualização:")} {lastUpdate.toLocaleString("pt-BR")}</p>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {impactMetrics.map((m, i) => {
          const Icon = m.icon;
          return (
            <div key={i} className="bg-mInput rounded-2xl p-4">
              <Icon size={18} className="text-mGreen mb-2" />
              <p className="text-lg lg:text-xl font-bold text-black dark:text-mText">{m.value}</p>
              <p className="text-xs text-mTextMuted">{m.label}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-2">
        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${conf.bg}`}>
          <ConfIcon size={14} className={conf.color} />
          <span className={`text-xs font-medium ${conf.color}`}>{t("Confiança:")} {t(conf.label)}</span>
        </div>
        {confidenceLevel === "insuficiente" && (
          <span className="text-xs text-orange-600 dark:text-orange-400 flex items-center gap-1">
            <AlertTriangle size={12} /> {t("Dados podem mudar com novas evidências")}
          </span>
        )}
      </div>
    </div>
  );
}
import React from "react";
import { ShieldCheck, AlertCircle, TrendingUp, HelpCircle } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const statusConfig = {
  verificado: { label: "Verificado", icon: ShieldCheck, color: "bg-green-500", text: "text-white" },
  estimado: { label: "Estimado", icon: AlertCircle, color: "bg-blue-500", text: "text-white" },
  projetado: { label: "Projetado", icon: TrendingUp, color: "bg-yellow-500", text: "text-white" },
  insuficiente: { label: "Insuficiente", icon: HelpCircle, color: "bg-gray-400", text: "text-white" },
};

export default function ConfidenceBadge({ metricStatus, confidenceScore }) {
  const { t } = useTranslation();
  const config = statusConfig[metricStatus] || statusConfig.insuficiente;
  const Icon = config.icon;
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${config.color} ${config.text}`}>
        <Icon size={14} />
        {t(config.label)}
      </span>
      {confidenceScore != null && (
        <span className="text-xs text-mTextMuted">
          {t("Confiança:")} <strong className="text-mText">{confidenceScore}%</strong>
        </span>
      )}
    </div>
  );
}
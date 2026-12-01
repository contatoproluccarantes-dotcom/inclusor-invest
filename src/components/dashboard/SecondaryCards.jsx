import React from "react";
import { Percent, Shield, Layers } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const riskLabels = {
  baixo: { label: "Baixo", color: "text-green-600" },
  medio: { label: "Médio", color: "text-yellow-600" },
  alto: { label: "Alto", color: "text-red-500" }
};

export default function SecondaryCards({ portfolio }) {
  const { t } = useTranslation();
  const totalInvested = portfolio?.total_invested || 2400;
  const currentValue = portfolio?.current_value || portfolio?.total_value || 2592;
  const profit = currentValue - totalInvested;
  const profitPct = totalInvested > 0 ? profit / totalInvested * 100 : 0;
  const risk = riskLabels[portfolio?.risk_level] || riskLabels.medio;
  const assetCount = (portfolio?.assets || []).length;
  const diversification = assetCount >= 5 ? t("Alta") : assetCount >= 3 ? t("Média") : t("Baixa");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="bg-mCard rounded-3xl border border-mBorder p-5">
        <div className="flex items-center gap-2 mb-2">
          <Percent size={16} className="text-accentBlue" />
          <p className="text-xs text-mTextMuted font-medium">{t("Rentabilidade total")}</p>
        </div>
        <p className={`text-xl font-bold font-heading ${profit >= 0 ? "text-accentBlue" : "text-red-500"}`}>
          {profit >= 0 ? "+" : ""}{profitPct.toFixed(1)}%
        </p>
        <p className="text-xs text-mTextMuted mt-1">{profit >= 0 ? t("No verde") : t("No vermelho")}</p>
      </div>
      <div className="bg-mCard rounded-3xl border border-mBorder p-5">
        <div className="flex items-center gap-2 mb-2">
          <Shield size={16} className="text-accentBlue" />
          <p className="text-xs text-mTextMuted font-medium">{t("Risco da carteira")}</p>
        </div>
        <p className={`text-xl font-bold font-heading text-[#ffd375] ${risk.color}`}>{t(risk.label)}</p>
        <p className="text-xs text-mTextMuted mt-1">{t("Baseado no seu perfil")}</p>
      </div>
      <div className="bg-mCard rounded-3xl border border-mBorder p-5">
        <div className="flex items-center gap-2 mb-2">
          <Layers size={16} className="text-accentBlue" />
          <p className="text-xs text-mTextMuted font-medium">{t("Diversificação")}</p>
        </div>
        <p className="text-xl font-bold font-heading text-mText">{diversification}</p>
        <p className="text-xs text-mTextMuted mt-1">{assetCount} {assetCount === 1 ? t("tipo de investimento") : t("tipos de investimento")}</p>
      </div>
    </div>);

}
import React from "react";
import { Wallet, TrendingUp, Heart } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const contributionMap = {
  ate_100: 100,
  100_500: 300,
  500_1000: 750,
  acima_1000: 1500
};

export default function MainCards({ portfolio, profile }) {
  const { t } = useTranslation();
  const contribution = contributionMap[profile?.contribution_capacity] || 200;
  const totalInvested = portfolio?.total_invested || contribution * 12;
  const currentValue = portfolio?.current_value || portfolio?.total_value || Math.round(totalInvested * 1.08);
  const pcdScore = portfolio?.pcd_score ?? 0;
  const growthPct = totalInvested > 0 ? (currentValue - totalInvested) / totalInvested * 100 : 0;

  const fmt = (v) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-gradient-to-br from-accentBlue/10 to-accentPurple/10 rounded-3xl shadow-lg shadow-black/5 p-8 w-full">
        <div className="flex items-center gap-2 mb-2">
          <Heart size={18} className="text-accentPurple" />
          <p className="text-xs text-mTextMuted font-medium uppercase tracking-wider">{t("IMPACTO DO SEU INVESTIMENTO NA CAUSA PCD")}</p>
        </div>
        <p className="text-[3.5rem] font-bold font-heading text-mText tracking-tight leading-none">
          {pcdScore}<span className="text-xl text-mTextMuted">/100</span>
        </p>
        <p className="text-sm text-mTextMuted mt-3">{t("O bem que seu dinheiro faz")}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-mCard rounded-3xl shadow-lg shadow-black/5 p-6">
          <div className="flex items-center gap-2 mb-2">
            <Wallet size={18} className="text-accentBlue" />
            <p className="text-xs text-mTextMuted font-medium uppercase tracking-wider">{t("Total investido")}</p>
          </div>
          <p className="text-[2rem] font-bold font-heading text-mText tracking-tight leading-none">{fmt(totalInvested)}</p>
          <p className="text-xs text-mTextMuted mt-2">{t("Quanto você já colocou")}</p>
        </div>

        <div className="bg-mCard rounded-3xl shadow-lg shadow-black/5 p-6">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={18} className="text-accentBlue" />
            <p className="text-xs text-mTextMuted font-medium uppercase tracking-wider">{t("VALOR ATUAL")}</p>
          </div>
          <p className="text-[2rem] font-bold font-heading text-mText tracking-tight leading-none">{fmt(currentValue)}</p>
          <p className="text-xs text-mTextMuted mt-2">{t("Quanto você teria hoje caso venda tudo o que investiu")}</p>
          <p className="text-xs text-accentBlue mt-2 font-medium">
            {growthPct >= 0 ? "+" : ""}{growthPct.toFixed(1)}% {t("de crescimento")}
          </p>
        </div>
      </div>
    </div>);

}
import React from "react";
import { Wallet, TrendingUp, Percent, Shield, Heart, Layers, Info } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const contributionMap = { ate_100: 100, "100_500": 300, "500_1000": 750, acima_1000: 1500 };
const riskLabels = { baixo: "Baixo", medio: "Médio", alto: "Alto" };
const riskColors = { baixo: "text-green-600", medio: "text-yellow-600", alto: "text-red-500" };

export default function PlanoSummary({ portfolio, profile, isReal }) {
  const { t } = useTranslation();
  const contribution = contributionMap[profile?.contribution_capacity] || 200;
  const pcdScore = portfolio?.pcd_score ?? 0;
  const risk = t(riskLabels[portfolio?.risk_level] || "Médio");
  const riskColor = riskColors[portfolio?.risk_level] || riskColors.medio;
  const assetCount = (portfolio?.assets || []).length;
  const diversification = assetCount >= 5 ? t("Alta") : assetCount >= 3 ? t("Média") : t("Baixa");
  const fmt = (v) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });

  // SIMULATED MODE — no fake financial values
  if (!isReal) {
    const projectedMonthly = contribution;
    const projectedAnnual = contribution * 12;

    return (
      <div className="mb-6">
        {/* Status banner */}
        <div className="bg-accentBlue/10 rounded-3xl p-5 mb-4">
          <div className="flex items-start gap-3">
            <Info size={20} className="text-accentBlue flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold font-heading text-mText">{t("Plano recomendado")}</p>
              <p className="text-xs text-mTextMuted mt-1 leading-relaxed">
                {t("Esta carteira foi montada pela IA com base no seu perfil. Os valores abaixo são projeções do que aconteceria se você seguir o plano. Eles não representam dinheiro investido.")}
              </p>
            </div>
          </div>
        </div>

        {/* Projection metrics — clearly labeled */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-mCard rounded-3xl border border-mBorder p-5">
            <div className="flex items-center gap-2 mb-2">
              <Wallet size={16} className="text-accentBlue" />
              <p className="text-xs text-mTextMuted font-medium">{t("Aporte mensal projetado")}</p>
            </div>
            <p className="text-xl font-bold font-heading text-mText">{fmt(projectedMonthly)}</p>
            <p className="text-[10px] text-mTextMuted mt-1">{t("Projeção")}</p>
          </div>
          <div className="bg-mCard rounded-3xl border border-mBorder p-5">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp size={16} className="text-accentBlue" />
              <p className="text-xs text-mTextMuted font-medium">{t("Aporte anual projetado")}</p>
            </div>
            <p className="text-xl font-bold font-heading text-mText">{fmt(projectedAnnual)}</p>
            <p className="text-[10px] text-mTextMuted mt-1">{t("Projeção")}</p>
          </div>
          <div className="bg-mCard rounded-3xl border border-mBorder p-5">
            <div className="flex items-center gap-2 mb-2">
              <Shield size={16} className={riskColor} />
              <p className="text-xs text-mTextMuted font-medium">{t("Risco")}</p>
            </div>
            <p className="text-xl font-bold font-heading text-mText">{risk}</p>
          </div>
          <div className="bg-mCard rounded-3xl border border-mBorder p-5">
            <div className="flex items-center gap-2 mb-2">
              <Heart size={16} className="text-accentPurple" />
              <p className="text-xs text-mTextMuted font-medium">{t("Impacto PcD")}</p>
            </div>
            <p className="text-xl font-bold font-heading text-mText">{pcdScore}/100</p>
          </div>
          <div className="bg-mCard rounded-3xl border border-mBorder p-5">
            <div className="flex items-center gap-2 mb-2">
              <Layers size={16} className="text-accentBlue" />
              <p className="text-xs text-mTextMuted font-medium">{t("Diversificação")}</p>
            </div>
            <p className="text-xl font-bold font-heading text-mText">{diversification}</p>
          </div>
          <div className="bg-mCard rounded-3xl border border-mBorder p-5">
            <div className="flex items-center gap-2 mb-2">
              <Percent size={16} className="text-mTextMuted" />
              <p className="text-xs text-mTextMuted font-medium">{t("Rentabilidade")}</p>
            </div>
            <p className="text-xl font-bold font-heading text-mTextMuted">{t("A definir")}</p>
            <p className="text-[10px] text-mTextMuted mt-1">{t("Sem dados reais")}</p>
          </div>
        </div>
      </div>
    );
  }

  // REAL MODE — actual financial metrics
  const totalInvested = portfolio?.total_invested || 0;
  const currentValue = portfolio?.current_value || 0;
  const profit = currentValue - totalInvested;
  const profitPct = totalInvested > 0 ? (profit / totalInvested) * 100 : 0;

  const metrics = [
    { icon: Wallet, label: t("Total investido"), value: fmt(totalInvested), color: "text-accentBlue" },
    { icon: TrendingUp, label: t("Valor atual"), value: fmt(currentValue), color: "text-accentBlue" },
    { icon: Percent, label: t("Rentabilidade"), value: `${profit >= 0 ? "+" : ""}${profitPct.toFixed(1)}%`, color: profit >= 0 ? "text-green-500" : "text-red-500" },
    { icon: Shield, label: t("Risco"), value: risk, color: riskColor },
    { icon: Heart, label: t("Impacto PcD"), value: `${pcdScore}/100`, color: "text-accentPurple" },
    { icon: Layers, label: t("Diversificação"), value: diversification, color: "text-accentBlue" },
  ];

  return (
    <div className="mb-6">
      <div className="bg-green-50 dark:bg-green-900/20 rounded-3xl p-5 mb-4">
        <div className="flex items-start gap-3">
          <Wallet size={20} className="text-green-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold font-heading text-green-600 dark:text-green-400">{t("Carteira real conectada")}</p>
            <p className="text-xs text-mTextMuted mt-1 leading-relaxed">
              {t("Os valores abaixo refletem seus investimentos reais registrados.")}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((m, i) => {
          const Icon = m.icon;
          return (
            <div key={i} className="bg-mCard rounded-3xl border border-mBorder p-5">
              <div className="flex items-center gap-2 mb-2">
                <Icon size={16} className={m.color} />
                <p className="text-xs text-mTextMuted font-medium">{m.label}</p>
              </div>
              <p className="text-xl font-bold font-heading text-mText">{m.value}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
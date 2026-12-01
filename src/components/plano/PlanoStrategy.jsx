import React from "react";
import { Target, Clock, Shield, Compass } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const riskLabels = { baixo: "Baixo", medio: "Médio", alto: "Alto" };
const riskColors = { baixo: "text-green-600", medio: "text-yellow-600", alto: "text-red-500" };
const riskBg = { baixo: "bg-green-100 dark:bg-green-900/30", medio: "bg-yellow-100 dark:bg-yellow-900/30", alto: "bg-red-100 dark:bg-red-900/30" };

const objectiveLabels = {
  crescimento: "Crescimento do patrimônio",
  preservacao: "Preservação do capital",
  renda: "Geração de renda",
  diversificacao: "Diversificação",
};

const timelineLabels = {
  curto: "Curto prazo (até 2 anos)",
  medio: "Médio prazo (2 a 5 anos)",
  longo: "Longo prazo (5+ anos)",
};

export default function PlanoStrategy({ portfolio, profile, isReal }) {
  const { t } = useTranslation();
  const risk = portfolio?.risk_level || "medio";
  const objective = profile?.objective || "crescimento";
  const timeline = profile?.timeline || "longo";

  const statusLabel = isReal
    ? t("Carteira real conectada")
    : t("Plano recomendado");
  const statusColor = isReal ? "bg-green-500" : "bg-accentBlue";
  const statusDesc = isReal
    ? t("Seus dados de investimento reais estão conectados.")
    : t("Esta é a carteira recomendada pela IA. Você ainda não tem posições reais registradas.");

  const strategyText = isReal
    ? t("Sua carteira real está sendo comparada com o plano recomendado para você.")
    : t("Siga o plano abaixo para construir sua carteira aos poucos, no seu ritmo.");

  const items = [
    {
      icon: Target,
      label: t("Objetivo"),
      value: t(objectiveLabels[objective] || objective),
    },
    {
      icon: Clock,
      label: t("Horizonte"),
      value: t(timelineLabels[timeline] || timeline),
    },
    {
      icon: Shield,
      label: t("Perfil de risco"),
      value: t(riskLabels[risk] || "Médio"),
      color: riskColors[risk],
      bg: riskBg[risk],
    },
  ];

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6 mb-6">
      <div className="flex items-center gap-2 mb-5">
        <Compass size={20} className="text-accentBlue" />
        <h2 className="text-lg font-bold font-heading text-mText">{t("Estratégia do seu plano")}</h2>
      </div>

      {/* Status badge */}
      <div className={`flex items-center gap-3 p-4 rounded-2xl ${isReal ? "bg-green-50 dark:bg-green-900/20" : "bg-accentBlue/10"} mb-5`}>
        <div className={`w-3 h-3 rounded-full ${statusColor} flex-shrink-0`} />
        <div>
          <p className="text-sm font-bold font-heading text-mText">{statusLabel}</p>
          <p className="text-xs text-mTextMuted mt-0.5">{statusDesc}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        {items.map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={i} className={`rounded-2xl p-4 ${item.bg || "bg-mInput/50"}`}>
              <div className="flex items-center gap-2 mb-2">
                <Icon size={16} className={item.color || "text-accentBlue"} />
                <p className="text-xs text-mTextMuted font-medium">{item.label}</p>
              </div>
              <p className="text-sm font-bold font-heading text-mText">{item.value.charAt(0).toUpperCase() + item.value.slice(1)}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl bg-mInput/30 p-4">
        <p className="text-sm text-mTextMuted leading-relaxed">{strategyText}</p>
      </div>
    </div>
  );
}
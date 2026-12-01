import React from "react";
import { Briefcase, Building2, Users, TrendingUp, Percent, Info } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const equivalences = [
  {
    key: "jobs_supported_per_1000",
    label: "Vagas inclusivas apoiadas",
    tooltip: "Equivale a vagas PcD mantidas com base em dados oficiais do emissor e evidência verificável.",
    icon: Briefcase,
    per1000: true,
  },
  {
    key: "companies_inclusive_supported",
    label: "Empresas inclusivas confirmadas",
    tooltip: "Empresas com práticas inclusivas verificadas em relatórios de sustentabilidade e inclusão e dados oficiais do emissor.",
    icon: Building2,
  },
  {
    key: "people_impacted_per_1000",
    label: "Pessoas com deficiência beneficiadas",
    tooltip: "Estimativa conservadora baseada em evidência do emissor e fator de atribuição.",
    icon: Users,
    per1000: true,
  },
  {
    key: "impact_per_1000",
    label: "Impacto por R$ 1.000 investidos",
    tooltip: "Score relativo de impacto social por R$ 1.000 investidos (escala 0-100).",
    icon: TrendingUp,
  },
  {
    key: "contribution_percentage",
    label: "Contribuição para a causa PcD",
    tooltip: "Percentual do investimento que flui direto para iniciativas inclusivas.",
    icon: Percent,
    suffix: "%",
  },
];

export default function ImpactEquivalences({ asset }) {
  const { t } = useTranslation();
  const items = equivalences.filter((e) => asset[e.key] != null && asset[e.key] !== "");

  if (items.length === 0) {
    return (
      <div className="bg-white dark:bg-mCard rounded-3xl p-6">
        <h3 className="text-sm font-bold text-mText mb-2">{t("Equivalências de impacto")}</h3>
        <p className="text-xs text-mTextMuted">{t("Dados de equivalência de impacto ainda não disponíveis para este ativo.")}</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-mCard rounded-3xl p-6">
      <h3 className="text-sm font-bold text-mText mb-3">{t("Equivalências de impacto")}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {items.map((e) => {
          const Icon = e.icon;
          const value = asset[e.key];
          const display = e.suffix === "%" ? `${value}%` : e.per1000 ? Number(value).toFixed(2) : value;
          return (
            <div key={e.key} className="flex items-start gap-3 bg-mInput rounded-2xl p-3">
              <div className="w-8 h-8 rounded-full bg-mGreen/10 flex items-center justify-center flex-shrink-0">
                <Icon size={16} className="text-accentPurple" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-1">
                  <span className="text-xs text-mTextMuted">{t(e.label)}</span>
                  <span title={e.tooltip} className="cursor-help">
                    <Info size={12} className="text-mTextMuted/50" />
                  </span>
                </div>
                <p className="text-lg font-bold text-mText">
                  {display}
                  {e.per1000 && <span className="text-xs font-normal text-mTextMuted ml-1">{t("por R$ 1.000")}</span>}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
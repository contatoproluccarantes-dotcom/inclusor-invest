import React from "react";
import { Calendar, ArrowRight, CheckCircle2, Circle, DollarSign } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const contributionMap = { ate_100: 100, "100_500": 300, "500_1000": 750, acima_1000: 1500 };
const timelineMonths = { curto: 12, medio: 36, longo: 60 };

export default function PlanoTimeline({ portfolio, profile, isReal }) {
  const { t } = useTranslation();
  const contribution = contributionMap[profile?.contribution_capacity] || 200;
  const months = timelineMonths[profile?.timeline] || 36;
  const totalInvested = portfolio?.total_invested || 0;
  const monthsElapsed = isReal && totalInvested > 0
    ? Math.min(Math.floor(totalInvested / contribution), months)
    : 0;

  const fmt = (v) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });

  const phases = [
    {
      id: 1,
      title: t("Fase 1 — Começar"),
      desc: t("Abra sua conta na corretora e faça o primeiro aporte"),
      amount: contribution,
      period: t("Mês 1"),
      done: monthsElapsed >= 1,
      current: monthsElapsed === 0,
    },
    {
      id: 2,
      title: t("Fase 2 — Constância"),
      desc: t("Aportes mensais para construir a base da carteira"),
      amount: contribution * 3,
      period: t("Meses 2-4"),
      done: monthsElapsed >= 4,
      current: monthsElapsed > 0 && monthsElapsed < 4,
    },
    {
      id: 3,
      title: t("Fase 3 — Diversificação"),
      desc: t("Agora que a base está pronta, adicione ativos de crescimento"),
      amount: contribution * 6,
      period: t("Meses 5-12"),
      done: monthsElapsed >= 12,
      current: monthsElapsed >= 4 && monthsElapsed < 12,
    },
    {
      id: 4,
      title: t("Fase 4 — Aceleração"),
      desc: t("Aportes contínuos para acelerar o crescimento do patrimônio"),
      amount: contribution * (months - 12),
      period: t(`Meses 13-${months}`),
      done: monthsElapsed >= months,
      current: monthsElapsed >= 12 && monthsElapsed < months,
    },
  ];

  const nextStep = phases.find((p) => !p.done) || phases[phases.length - 1];
  const totalPlanned = contribution * months;
  const progressPct = isReal && totalInvested > 0
    ? Math.min(Math.round((totalInvested / totalPlanned) * 100), 100)
    : 0;

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6 mb-6">
      <div className="flex items-center gap-2 mb-1">
        <Calendar size={20} className="text-accentBlue" />
        <h2 className="text-lg font-bold font-heading text-mText">{t("Linha do tempo de aportes")}</h2>
      </div>
      <p className="text-xs text-mTextMuted mb-5">
        {isReal
          ? t("Seu progresso real e próximos passos")
          : t("Quanto aportar, em que ordem e quando")}
      </p>

      {/* Next step callout */}
      <div className="rounded-2xl bg-gradient-to-br from-accentBlue/10 to-accentPurple/10 p-4 mb-5">
        <div className="flex items-center gap-2 mb-1">
          <ArrowRight size={16} className="text-accentBlue" />
          <p className="text-xs font-bold text-accentBlue uppercase tracking-wide">{t("Próximo passo")}</p>
        </div>
        <p className="text-sm font-bold font-heading text-mText">{nextStep.title}</p>
        <p className="text-xs text-mTextMuted mt-0.5">{nextStep.desc}</p>
      </div>

      {/* Progress bar (only in real mode) */}
      {isReal && totalInvested > 0 && (
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-mTextMuted">{t("Progresso do plano")}</p>
            <p className="text-xs font-bold text-mText">{progressPct}%</p>
          </div>
          <div className="h-2.5 rounded-full bg-mInput overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-accentBlue to-accentPurple" style={{ width: `${progressPct}%` }} />
          </div>
          <p className="text-xs text-mTextMuted mt-1">{fmt(totalInvested)} {t("de")} {fmt(totalPlanned)}</p>
        </div>
      )}

      {/* Timeline */}
      <div className="space-y-3">
        {phases.map((phase, i) => {
          const Icon = phase.done ? CheckCircle2 : phase.current ? Circle : Circle;
          return (
            <div key={phase.id} className={`flex gap-3 ${phase.done ? "opacity-60" : ""}`}>
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  phase.done ? "bg-green-500" : phase.current ? "bg-accentBlue" : "bg-mInput"
                }`}>
                  <Icon size={16} className={phase.done ? "text-white" : phase.current ? "text-white" : "text-mTextMuted"} />
                </div>
                {i < phases.length - 1 && (
                  <div className={`w-0.5 flex-1 min-h-[24px] ${phase.done ? "bg-green-500" : "bg-mBorder"}`} />
                )}
              </div>
              <div className="flex-1 pb-3">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-sm font-bold font-heading text-mText">{phase.title}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    phase.done ? "bg-green-100 dark:bg-green-900/30 text-green-600"
                    : phase.current ? "bg-accentBlue/10 text-accentBlue"
                    : "bg-mInput text-mTextMuted"
                  }`}>
                    {phase.done ? t("Concluído") : phase.current ? t("Atual") : t("Pendente")}
                  </span>
                </div>
                <p className="text-xs text-mTextMuted mb-1">{phase.desc}</p>
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1 text-mText">
                    <DollarSign size={12} className="text-mTextMuted" />
                    {fmt(phase.amount)}
                  </span>
                  <span className="text-mTextMuted">{phase.period}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
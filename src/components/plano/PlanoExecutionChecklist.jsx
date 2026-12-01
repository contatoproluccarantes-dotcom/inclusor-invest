import React, { useState } from "react";
import { CheckSquare, CheckCircle2, Circle } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export default function PlanoExecutionChecklist({ portfolio, isReal }) {
  const { t } = useTranslation();
  const [checked, setChecked] = useState({});

  const toggle = (id) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const steps = [
    { id: "account", label: t("Abrir conta em corretora"), desc: t("Escolha uma corretora e faça o cadastro. É gratuito.") },
    { id: "transfer", label: t("Transferir dinheiro para a corretora"), desc: t("Use TED ou Pix para transferir o valor do primeiro aporte.") },
    { id: "first_invest", label: t("Fazer o primeiro aporte"), desc: t("Comece pela renda fixa (base de segurança) antes de investir em renda variável.") },
    { id: "monthly", label: t("Configurar aportes mensais"), desc: t("Defina um valor mensal e mantenha a constância.") },
    { id: "diversify", label: t("Diversificar para renda variável"), desc: t("Só depois que a base de renda fixa estiver pronta, adicione ações, ETFs ou FIIs.") },
    { id: "review", label: t("Revisar a cada 6 meses"), desc: t("Verifique se a carteira continua alinhada ao seu perfil e reequilibre se necessário.") },
  ];

  const completedCount = Object.values(checked).filter(Boolean).length;
  const progressPct = Math.round((completedCount / steps.length) * 100);

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6 mb-6">
      <div className="flex items-center gap-2 mb-1">
        <CheckSquare size={20} className="text-accentBlue" />
        <h2 className="text-lg font-bold font-heading text-mText">{t("Checklist de execução")}</h2>
      </div>
      <p className="text-xs text-mTextMuted mb-5">
        {t("Passo a passo para colocar seu plano em prática")}
      </p>

      {/* Progress */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-mTextMuted">{t("Progresso")}</p>
          <p className="text-xs font-bold text-mText">{completedCount}/{steps.length}</p>
        </div>
        <div className="h-2 rounded-full bg-mInput overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-green-400 to-green-500 transition-all" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-2">
        {steps.map((step, i) => {
          const isChecked = checked[step.id];
          return (
            <button
              key={step.id}
              onClick={() => toggle(step.id)}
              className={`w-full flex items-start gap-3 p-3 rounded-2xl text-left transition-all ${
                isChecked ? "bg-green-50 dark:bg-green-900/15 border border-green-200 dark:border-green-800" : "bg-mInput/50 border border-transparent hover:bg-mInput"
              }`}
            >
              <div className="flex-shrink-0 mt-0.5">
                {isChecked ? (
                  <CheckCircle2 size={20} className="text-green-500" />
                ) : (
                  <Circle size={20} className="text-mTextMuted" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isChecked ? "bg-green-500 text-white" : "bg-mTextMuted text-white"}`}>
                    {i + 1}
                  </span>
                  <p className={`text-sm font-bold font-heading ${isChecked ? "text-green-600 dark:text-green-400 line-through" : "text-mText"}`}>
                    {step.label}
                  </p>
                </div>
                <p className="text-xs text-mTextMuted mt-0.5">{step.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {completedCount === steps.length && (
        <div className="mt-4 rounded-2xl bg-green-50 dark:bg-green-900/20 p-4 text-center">
          <CheckCircle2 size={24} className="text-green-500 mx-auto mb-2" />
          <p className="text-sm font-bold text-green-600 dark:text-green-400">{t("Parabéns! Seu plano está em execução.")}</p>
        </div>
      )}
    </div>
  );
}
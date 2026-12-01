import React from "react";
import { Compass, BookOpen, ShoppingCart, Wallet, LineChart } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export default function PlanoGuide({ isReal }) {
  const { t } = useTranslation();

  const steps = [
    { icon: Compass, label: t("Entender a estratégia"), desc: t("Veja o que o plano busca") },
    { icon: BookOpen, label: t("Conhecer os ativos"), desc: t("Saiba o papel de cada um") },
    { icon: ShoppingCart, label: t("Ver como investir"), desc: t("Passo a passo prático") },
    { icon: Wallet, label: t("Iniciar aportes"), desc: t("Comece a investir") },
    { icon: LineChart, label: t("Acompanhar"), desc: t("Monitore seu progresso") },
  ];

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-5 mb-6">
      <div className="flex items-center gap-5 overflow-x-auto no-overscroll pb-1">
        {steps.map((step, i) => {
          const Icon = step.icon;
          const isLast = i === steps.length - 1;
          return (
            <div key={i} className="flex items-center gap-3 flex-shrink-0">
              <div className="flex flex-col items-center gap-1.5 w-20 text-center">
                <div className="w-11 h-11 rounded-2xl bg-mInput/70 flex items-center justify-center">
                  <Icon size={18} className="text-accentBlue" />
                </div>
                <div>
                  <p className="text-[10px] text-mTextMuted leading-tight">{step.label}</p>
                  <p className="text-[9px] text-mTextMuted/70 leading-tight mt-0.5">{step.desc}</p>
                </div>
              </div>
              {!isLast && (
                <div className="w-6 h-px bg-mBorder flex-shrink-0" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
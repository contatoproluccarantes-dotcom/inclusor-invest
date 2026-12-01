import React from "react";
import { Link } from "react-router-dom";
import PageHeader from "@/components/layout/PageHeader";
import { Heart, Shield, BookOpen, ArrowRight } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export default function OnboardingView() {
  const { t } = useTranslation();
  return (
    <>
      <PageHeader title={t("Bem-vindo ao Inclusor Invest")} subtitle={t("Investimento inclusivo e acessível")} mobileTitle={t("Inclusor")} mobileSubtitle={t("Bem-vindo")} />
      <div className="flex flex-col items-center justify-center py-6 lg:py-20 px-2">
        <h2 className="lg:hidden mb-3 [font-family:'Plus_Jakarta_Sans',_ui-sans-serif,_system-ui,_sans-serif] font-bold text-left text-[#6e159e] text-5xl">{t("Seja bem-vindo(a)")}</h2>
        <p className="text-sm max-w-md mb-8 text-left [font-family:'Plus_Jakarta_Sans',_ui-sans-serif,_system-ui,_sans-serif] font-medium text-[#000000] dark:text-[#ffffff]">{t("Vamos conversar para entender seus objetivos e montar uma carteira personalizada de investimento inclusivo.")}

        </p>
        <Link to="/chat">
          <button className="px-8 py-3.5 rounded-full bg-black dark:bg-mGreen text-white dark:text-onAccent font-semibold text-sm hover:scale-105 transition-transform flex items-center gap-2">
            {t("Começar entrevista")} <ArrowRight size={18} />
          </button>
        </Link>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12 max-w-2xl w-full">
          {[
          { icon: Heart, title: t("Inclusão PcD"), desc: t("Score rigoroso e verificável") },
          { icon: Shield, title: t("Seguro"), desc: t("Perfilado para seu risco") },
          { icon: BookOpen, title: t("Educativo"), desc: t("Linguagem simples e clara") }].
          map((f) =>
          <div key={f.title} className="bg-mCard rounded-lg border border-mBorder p-5 text-center">
              <f.icon size={24} className="text-accentBlue mx-auto mb-2" />
              <p className="text-sm font-semibold text-mText">{f.title}</p>
              <p className="text-xs text-mTextMuted mt-1">{f.desc}</p>
            </div>
          )}
        </div>
      </div>
    </>);

}
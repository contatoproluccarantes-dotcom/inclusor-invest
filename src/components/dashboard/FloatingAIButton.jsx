import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export default function FloatingAIButton() {
  const { t } = useTranslation();
  return (
    <Link
      to="/chat"
      className="fixed bottom-24 lg:bottom-8 left-4 z-40 flex items-center gap-2 px-5 py-3 rounded-full shadow-lg hover:scale-105 transition-transform text-[hsl(var(--background))] bg-[#a600ff] dark:bg-[#d3baf8] dark:text-[#2a0a4e]">{t("Falar com a IA")}



    </Link>);

}
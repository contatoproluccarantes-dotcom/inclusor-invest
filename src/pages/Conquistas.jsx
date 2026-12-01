import React, { useState, useEffect } from "react";
import { backend } from "@/api/client";
import PageHeader from "@/components/layout/PageHeader";
import { Trophy, Check, Lock } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const defaultAchievements = [
  { title: "Primeiro Passo", description: "Você iniciou sua jornada no Inclusor Invest", icon: "sparkles", earned: false },
  { title: "Perfil Completo", description: "Você definiu seu perfil de investidor", icon: "user", earned: false },
  { title: "Primeira Carteira", description: "Sua primeira carteira foi montada", icon: "wallet", earned: false },
  { title: "Inclusão em Foco", description: "Você priorizou inclusão PcD", icon: "heart", earned: false },
  { title: "Aprendiz", description: "Você visitou a página Como Funciona", icon: "book", earned: false },
  { title: "Explorador", description: "Você explorou ativos no Descobrir", icon: "compass", earned: false },
];

export default function Conquistas() {
  const { t } = useTranslation();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await backend.entities.Achievement.list();
        if (data.length > 0) {
          setAchievements(data);
        } else {
          setAchievements(defaultAchievements);
        }
      } catch (e) {
        setAchievements(defaultAchievements);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-gray-200 dark:border-mCard border-t-[#85A5FF] dark:border-t-mGreen rounded-full animate-spin" />
      </div>
    );
  }

  const earnedCount = achievements.filter((a) => a.earned).length;

  return (
    <>
      <PageHeader title={t("Conquistas")} subtitle={t("Seu progresso no Inclusor Invest")} mobileTitle={t("Conquistas")} mobileSubtitle={t("Seu progresso")} showBack />

      <div className="flex items-center gap-3 mb-6 px-2">
        <Trophy size={24} className="text-[#85A5FF] dark:text-mGreen" />
        <p className="text-sm text-gray-500 dark:text-mTextMuted">
          {earnedCount} {t("de")} {achievements.length} {t("conquistas")}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {achievements.map((a, i) => (
          <div
            key={i}
            className={`rounded-3xl p-5 text-center transition-all ${
              a.earned
                ? "bg-white dark:bg-mCard opacity-100"
                : "bg-mInput opacity-50"
            }`}
          >
            <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 ${
              a.earned ? "bg-mGreen" : "bg-gray-300 dark:bg-mBorder"
            }`}>
              {a.earned ? (
                <Check size={24} className="text-onAccent" />
              ) : (
                <Lock size={20} className="text-gray-500 dark:text-mTextMuted" />
              )}
            </div>
            <p className="text-sm font-bold text-black dark:text-mText">{t(a.title)}</p>
            <p className="text-xs text-gray-500 dark:text-mTextMuted mt-1">{t(a.description)}</p>
          </div>
        ))}
      </div>
    </>
  );
}
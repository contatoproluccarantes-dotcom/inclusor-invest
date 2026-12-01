import React, { useState, useEffect } from "react";
import { backend } from "@/api/client";
import { Sparkles, CheckCircle, Activity, TrendingUp, AlertTriangle, ChevronRight } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const confidenceConfig = {
  verificada: { label: "Verificada", color: "text-green-600 dark:text-green-400", icon: CheckCircle },
  estimada: { label: "Estimada", color: "text-blue-600 dark:text-blue-400", icon: Activity },
  projetada: { label: "Projetada", color: "text-purple-600 dark:text-purple-400", icon: TrendingUp },
  insuficiente: { label: "Insuficiente", color: "text-orange-600 dark:text-orange-400", icon: AlertTriangle }
};

const priorityOrder = { alta: 0, media: 1, baixa: 2 };
const priorityColor = { alta: "bg-red-500", media: "bg-blue-500", baixa: "bg-gray-400" };

export default function RecommendationsPanel({ user, profile }) {
  const { t } = useTranslation();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  const isBeginner = profile?.knowledge_level === "iniciante" || !profile?.onboarding_complete;

  useEffect(() => {
    if (!user?.id) return;

    const load = () => {
      backend.entities.Recommendation.filter({ created_by_id: user.id, status: "active" }, "-created_date", 10)
        .then((recs) => {
          setRecommendations(recs.sort((a, b) => (priorityOrder[a.priority] ?? 9) - (priorityOrder[b.priority] ?? 9)));
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    };

    load();
    const unsubscribe = backend.entities.Recommendation.subscribe(() => load());
    return unsubscribe;
  }, [user?.id]);

  if (loading || recommendations.length === 0) return null;

  return (
    <div className="bg-white dark:bg-mCard rounded-3xl p-5 shadow-lg">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles size={18} className="text-mGreen" />
        <h3 className="font-heading font-bold text-base text-black dark:text-mText">{t("Recomendações para você")}</h3>
      </div>

      <div className="space-y-2">
        {recommendations.slice(0, isBeginner ? 3 : 10).map((rec, i) => {
          const conf = confidenceConfig[rec.confidence_level] || confidenceConfig.estimada;
          const ConfIcon = conf.icon;
          return (
            <div key={rec.id || i} className="flex items-start gap-3 p-3 rounded-2xl bg-mInput hover:bg-mInput/80 transition-colors cursor-pointer">
              <div className={`w-2 h-2 rounded-full ${priorityColor[rec.priority] || "bg-gray-400"} mt-1.5`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-black dark:text-mText">{rec.asset_name}</p>
                <p className="text-xs text-mTextMuted">{rec.reason}</p>
                {!isBeginner && (
                  <div className="flex items-center gap-3 mt-1">
                    <span className={`text-xs ${conf.color} flex items-center gap-1`}>
                      <ConfIcon size={12} /> {t(conf.label)}
                    </span>
                    <span className="text-xs text-mTextMuted">{t("PcD:")} {rec.score_pcd}</span>
                    <span className="text-xs text-mTextMuted">{t("Evidência:")} {rec.evidence_grade}</span>
                  </div>
                )}
              </div>
              <ChevronRight size={16} className="text-mTextMuted shrink-0 mt-1" />
            </div>
          );
        })}
      </div>

      {isBeginner && recommendations.length > 3 && (
        <p className="text-xs text-mTextMuted mt-2 text-center">{t("Mais recomendações disponíveis conforme você avança")}</p>
      )}
    </div>
  );
}
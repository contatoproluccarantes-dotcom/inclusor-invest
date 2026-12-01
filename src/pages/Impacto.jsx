import React, { useState, useEffect, useCallback } from "react";
import { backend } from "@/api/client";
import PageHeader from "@/components/layout/PageHeader";
import PullToRefresh from "@/components/mobile/PullToRefresh";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Heart, Users, Briefcase, TrendingUp, Building2, Sparkles, CheckCircle, Activity } from "lucide-react";

export default function Impacto() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const response = await backend.functions.invoke("calculatePlanImpact", { user_id: user.id });
      setData(response.data?.plan_impact || response.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <>
        <PageHeader title={t("Impacto")} subtitle={t("Seu impacto social")} mobileTitle={t("Impacto")} mobileSubtitle={t("Impacto social")} showBack />
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-gray-200 dark:border-mCard border-t-[#85A5FF] dark:border-t-mGreen rounded-full animate-spin" />
        </div>
      </>
    );
  }

  const impact = data || {};
  const hasData = impact.total_impact_score > 0 || impact.portfolio_value > 0;

  const metrics = [
    { icon: Heart, label: t("Score de impacto"), value: impact.total_impact_score?.toFixed(1) || "0", color: "text-mGreen" },
    { icon: Briefcase, label: t("Vagas inclusivas apoiadas"), value: impact.total_jobs_supported?.toFixed(1) || "0", color: "text-accentPurple" },
    { icon: Users, label: t("Pessoas impactadas"), value: Math.round(impact.total_people_impacted || 0), color: "text-accentBlue" },
    { icon: Building2, label: t("Empresas inclusivas"), value: impact.total_companies_supported || 0, color: "text-mGreen" },
  ];

  const verifiedPct = impact.total_impact_score > 0
    ? Math.round((impact.verified_impact_score / impact.total_impact_score) * 100)
    : 0;

  const causes = Object.entries(impact.contribution_by_cause || {});

  return (
    <PullToRefresh onRefresh={loadData}>
      <>
        <PageHeader title={t("Impacto")} subtitle={t("Seu impacto social")} mobileTitle={t("Impacto")} mobileSubtitle={t("Impacto social")} showBack />

        {!hasData ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="w-20 h-20 rounded-full bg-mPurpleLight dark:bg-mPurple-light flex items-center justify-center mb-5">
              <Heart size={36} className="text-mGreen dark:text-mPurple" />
            </div>
            <h2 className="font-heading font-bold text-lg text-black dark:text-mText mb-2 text-center">{t("Seu impacto aparecerá aqui")}</h2>
            <p className="text-sm text-mTextMuted text-center max-w-xs">
              {t("Quando você tiver um plano de investimento ativo, suas métricas de impacto social serão calculadas e exibidas aqui.")}
            </p>
          </div>
        ) : (
          <>
            <div className="bg-gradient-to-br from-mGreen to-accentPurple rounded-3xl p-6 mb-4 text-white shadow-lg">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={18} />
                <p className="text-sm font-semibold opacity-90">{t("Impacto total do seu plano")}</p>
              </div>
              <p className="text-4xl font-extrabold font-heading">{impact.total_impact_score?.toFixed(1) || "0"}</p>
              <p className="text-xs opacity-80 mt-1">{impact.comparison_with_recommended || ""}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              {metrics.map((m, i) => {
                const Icon = m.icon;
                return (
                  <div key={i} className="bg-white dark:bg-mCard rounded-3xl p-4 shadow-lg">
                    <Icon size={20} className={m.color} />
                    <p className="text-2xl font-bold text-black dark:text-mText mt-2">{m.value}</p>
                    <p className="text-[11px] text-mTextMuted leading-tight">{m.label}</p>
                  </div>
                );
              })}
            </div>

            <div className="bg-white dark:bg-mCard rounded-3xl p-5 mb-4 shadow-lg">
              <h3 className="font-heading font-bold text-sm text-black dark:text-mText mb-3">{t("Confiança das métricas")}</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-500" />
                    <span className="text-xs text-mTextMuted">{t("Verificadas")}</span>
                  </div>
                  <span className="text-xs font-bold text-black dark:text-mText">{verifiedPct}%</span>
                </div>
                <div className="h-2 bg-mInput rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full" style={{ width: `${verifiedPct}%` }} />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity size={16} className="text-blue-500" />
                    <span className="text-xs text-mTextMuted">{t("Estimadas")}</span>
                  </div>
                  <span className="text-xs font-bold text-black dark:text-mText">{impact.estimated_impact_score?.toFixed(1) || "0"}</span>
                </div>
              </div>
            </div>

            {causes.length > 0 && (
              <div className="bg-white dark:bg-mCard rounded-3xl p-5 mb-4 shadow-lg">
                <h3 className="font-heading font-bold text-sm text-black dark:text-mText mb-3">{t("Impacto por causa")}</h3>
                <div className="space-y-2.5">
                  {causes.map(([cause, pct], i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-mTextMuted">{cause}</span>
                        <span className="text-xs font-bold text-black dark:text-mText">{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-mInput rounded-full overflow-hidden">
                        <div className="h-full bg-mGreen rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {impact.biggest_impact_source && (
              <div className="bg-white dark:bg-mCard rounded-3xl p-5 shadow-lg">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp size={16} className="text-mGreen" />
                  <h3 className="font-heading font-bold text-sm text-black dark:text-mText">{t("Maior fonte de impacto")}</h3>
                </div>
                <p className="text-sm text-black dark:text-mText font-semibold">{impact.biggest_impact_source}</p>
              </div>
            )}

            <p className="text-[10px] text-mTextMuted text-center mt-4">
              {t("Metodologia")} {impact.methodology_version || "v2.0-impact"} • {t("Atualizado em")} {impact.last_updated || "—"}
            </p>
          </>
        )}
      </>
    </PullToRefresh>
  );
}
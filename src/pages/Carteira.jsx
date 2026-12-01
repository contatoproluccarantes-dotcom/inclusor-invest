import React, { useState, useEffect, useCallback } from "react";
import PullToRefresh from "@/components/mobile/PullToRefresh";
import { backend } from "@/api/client";
import { Link } from "react-router-dom";
import { MessageCircle, RefreshCw } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import PlanoStrategy from "@/components/plano/PlanoStrategy";
import PlanoGuide from "@/components/plano/PlanoGuide";
import PlanoSummary from "@/components/plano/PlanoSummary";
import PlanoRecommendedAssets from "@/components/plano/PlanoRecommendedAssets";
import PlanoLogic from "@/components/plano/PlanoLogic";
import PlanoTimeline from "@/components/plano/PlanoTimeline";
import PlanoRiskAlerts from "@/components/plano/PlanoRiskAlerts";
import PlanoExecutionChecklist from "@/components/plano/PlanoExecutionChecklist";
import PlanoInsights from "@/components/plano/PlanoInsights";
import PlanoImpact from "@/components/plano/PlanoImpact";
import PlanoConnection from "@/components/plano/PlanoConnection";
import { useAuth } from "@/lib/AuthContext";
import { usePreviewMode } from "@/lib/previewContext";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export default function Carteira() {
  const { user } = useAuth();
  const { previewMode } = usePreviewMode();
  const { t } = useTranslation();
  const isAdmin = user?.role === "admin";
  const [portfolio, setPortfolio] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const fetchAll = isAdmin && previewMode === "established";
      const query = fetchAll ? {} : { created_by_id: user.id };
      const portfolios = await backend.entities.Portfolio.filter(query);
      if (portfolios.length > 0) setPortfolio(portfolios[0]);
      const profiles = await backend.entities.InvestorProfile.filter(query);
      if (profiles.length > 0) setProfile(profiles[0]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [user.id, previewMode, isAdmin]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-gray-200 dark:border-mCard border-t-[#85A5FF] dark:border-t-mGreen rounded-full animate-spin" />
      </div>
    );
  }

  const effectivePortfolio = previewMode === "onboarding" ? null : portfolio;

  // MODE DETERMINATION: real vs simulated
  const isReal = Boolean(
    effectivePortfolio?.total_invested && effectivePortfolio.total_invested > 0 &&
    effectivePortfolio?.current_value && effectivePortfolio.current_value > 0
  );

  const riskLabel = effectivePortfolio?.risk_level === "baixo"
    ? t("baixo risco")
    : effectivePortfolio?.risk_level === "alto"
    ? t("alto risco")
    : t("risco médio");
  const lastUpdate = effectivePortfolio?.updated_date
    ? new Date(effectivePortfolio.updated_date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
    : t("hoje");

  const subtitle = effectivePortfolio
    ? `${t("Carteira com")} ${riskLabel} · ${t("Atualizada em")} ${lastUpdate}`
    : t("Seu plano de investimento personalizado");

  return (
    <PullToRefresh onRefresh={loadData}>
      <PageHeader
        title={t("Meu Plano")}
        subtitle={subtitle}
        mobileTitle={t("Meu Plano")}
        mobileSubtitle={t("Seu plano")}
        showBack
      />

      {/* Toolbar — sincronizar e chat */}
      <div className="flex items-center gap-2 mb-6">
        <button
          onClick={handleSync}
          disabled={syncing}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-mInput text-mText text-sm font-medium hover:bg-mBorder/30 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={16} className={syncing ? "animate-spin" : ""} />
          <span className="hidden sm:inline">{syncing ? t("Sincronizando...") : t("Sincronizar")}</span>
        </button>
        <Link
          to="/chat"
          className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-mGreen text-onAccent text-sm font-medium hover:scale-105 transition-transform"
        >
          <MessageCircle size={16} />
          <span>{t("Abrir chat")}</span>
        </Link>
      </div>

      {!effectivePortfolio ? (
        <div className="flex flex-col items-center justify-center py-12 px-4">
          <MessageCircle size={40} className="text-gray-300 dark:text-mTextMuted mb-4" />
          <p className="text-sm text-gray-500 dark:text-mTextMuted text-center mb-4">
            {t("Você ainda não tem um plano montado.")}
          </p>
          <Link to="/chat">
            <button className="px-6 py-3 rounded-full bg-mGreen text-onAccent font-semibold text-sm">
              {t("Conversar com a IA")}
            </button>
          </Link>
        </div>
      ) : (
        <>
          {/* 1. Estratégia do plano — visão geral */}
          <PlanoStrategy portfolio={effectivePortfolio} profile={profile} isReal={isReal} />

          {/* 2. Guia de navegação — ordem de execução */}
          <PlanoGuide isReal={isReal} />

          {/* 3. Métricas (reais no modo real, projeção no modo simulado) */}
          <PlanoSummary portfolio={effectivePortfolio} profile={profile} isReal={isReal} />

          {/* 4. Carteira recomendada + educação de investimento */}
          <PlanoRecommendedAssets portfolio={effectivePortfolio} isReal={isReal} />

          {/* 5. Lógica explicada — por que o mix faz sentido */}
          <PlanoLogic portfolio={effectivePortfolio} profile={profile} isReal={isReal} />

          {/* 6. Linha do tempo de aportes */}
          <PlanoTimeline portfolio={effectivePortfolio} profile={profile} isReal={isReal} />

          {/* 5. Alertas de risco */}
          <PlanoRiskAlerts portfolio={effectivePortfolio} />

          {/* 6. Checklist de execução (apenas modo simulado) */}
          {!isReal && <PlanoExecutionChecklist portfolio={effectivePortfolio} isReal={isReal} />}

          {/* 7. Análise da IA — lógica explicada */}
          <PlanoInsights portfolio={effectivePortfolio} />

          {/* 8. Impacto (projeção no modo simulado) */}
          <PlanoImpact portfolio={effectivePortfolio} profile={profile} isReal={isReal} />

          {/* 9. Conexão e importação de carteira real */}
          <PlanoConnection />
        </>
      )}
    </PullToRefresh>
  );
}
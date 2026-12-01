import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { backend } from "@/api/client";
import PageHeader from "@/components/layout/PageHeader";
import ImpactBar from "@/components/asset/ImpactBar";
import ConfidenceBadge from "@/components/asset/ConfidenceBadge";
import ImpactEquivalences from "@/components/asset/ImpactEquivalences";
import InfoBlocks from "@/components/asset/InfoBlocks";
import { useToast } from "@/components/ui/use-toast";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Plus, GitCompare, Bookmark } from "lucide-react";

const scoreLabels = [
  { key: "score_empregabilidade_pcd", label: "Vagas inclusivas apoiadas", tooltip: "Equivale a vagas PcD mantidas com base em dados oficiais do emissor e evidência verificável." },
  { key: "score_acessibilidade_digital", label: "Acessibilidade em prática", tooltip: "Equivale a acessibilidade implementada em canais digitais e físicos." },
  { key: "score_acoes_sustentaveis", label: "Ações sustentáveis", tooltip: "Práticas de sustentabilidade e responsabilidade socioambiental." },
  { key: "score_transparencia_inclusao", label: "Transparência e inclusão", tooltip: "Baseado em relatórios de sustentabilidade e inclusão e dados oficiais do emissor." },
  { key: "score_impacto_comunidade", label: "Impacto social observável", tooltip: "Equivale a alcance social observável na comunidade." },
];

const typeLabels = {
  renda_fixa: "Renda Fixa",
  renda_variavel: "Renda Variável",
  fundos: "Fundos",
  fiis: "FIIs",
  etfs: "ETFs",
  tematicos: "Temáticos",
};

const recLabels = {
  recomendada_prioridade: { label: "Recomendada", color: "bg-green-500" },
  recomendado_cautela: { label: "Com Cautela", color: "bg-yellow-500" },
  nao_recomendado: { label: "Não Recomendado", color: "bg-red-500" },
};

export default function AssetDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await backend.functions.invoke("getAssetDetails", { asset_id: id });
        setAsset(res.data.asset);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-gray-200 dark:border-mCard border-t-[#85A5FF] dark:border-t-mGreen rounded-full animate-spin" />
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="text-center py-20">
        <p className="text-sm text-mTextMuted mb-4">{t("Ativo não encontrado.")}</p>
        <Link to="/descobrir" className="text-mGreen text-sm font-medium">{t("Voltar ao catálogo")}</Link>
      </div>
    );
  }

  const rec = recLabels[asset.recommendation] || {};
  const odsGoals = Array.isArray(asset.ods_goals) ? asset.ods_goals : [];
  const detailedCriteria = Array.isArray(asset.detailed_criteria) ? asset.detailed_criteria : [];

  return (
    <>
      <PageHeader title={t("Detalhe do ativo")} mobileTitle={t("Detalhe")} showBack />

      <div className="bg-white dark:bg-mCard rounded-3xl p-6 mb-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-xs text-mTextMuted mb-1">{t(typeLabels[asset.type]) || asset.type}</p>
            <h1 className="text-xl font-bold text-mText">{asset.name}</h1>
            {asset.issuer && <p className="text-xs text-mTextMuted mt-1">{asset.issuer}</p>}
          </div>
          {rec.label && (
            <span className={`px-3 py-1.5 rounded-full text-xs font-semibold text-white ${rec.color}`}>
              {t(rec.label)}
            </span>
          )}
        </div>
        {asset.simple_description && <p className="text-sm text-mTextMuted">{asset.simple_description}</p>}
        {!asset.simple_description && asset.description && <p className="text-sm text-mTextMuted">{asset.description}</p>}
      </div>

      <div className="bg-white dark:bg-mCard rounded-3xl p-6 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-mText">{t("Score PcD")}</h3>
          <ConfidenceBadge metricStatus={asset.metric_status} confidenceScore={asset.confidence_score} />
        </div>
        <ImpactBar score={asset.score_pcd} label={t("Score PcD (0-100)")} />
        <div className="mt-3">
          <ImpactBar score={asset.final_score} label={t("Score final")} color="bg-accentPurple" />
        </div>
        {asset.inclusivity_explanation && (
          <div className="mt-4 p-3 bg-mInput rounded-2xl">
            <p className="text-xs text-mText">{asset.inclusivity_explanation}</p>
          </div>
        )}
        {asset.non_inclusive_reasons && (
          <div className="mt-2 p-3 bg-red-50 dark:bg-red-950/30 rounded-2xl">
            <p className="text-xs text-red-600 dark:text-red-400">{asset.non_inclusive_reasons}</p>
          </div>
        )}
        {asset.pcd_impact_estimate && (
          <div className="mt-2 p-3 bg-mInput rounded-2xl">
            <p className="text-xs font-semibold text-mText mb-1">{t("Estimativa de impacto PcD")}</p>
            <p className="text-xs text-mTextMuted">{asset.pcd_impact_estimate}</p>
          </div>
        )}
        {asset.damages_avoided && (
          <div className="mt-2 p-3 bg-mInput rounded-2xl">
            <p className="text-xs font-semibold text-mText mb-1">{t("Danos evitados")}</p>
            <p className="text-xs text-mTextMuted">{asset.damages_avoided}</p>
          </div>
        )}
      </div>

      {asset.inclusion_bullets && asset.inclusion_bullets.length > 0 && (
        <div className="bg-white dark:bg-mCard rounded-3xl p-6 mb-4">
          <h3 className="text-sm font-bold text-mText mb-3">{t("Pontos de inclusão")}</h3>
          <ul className="space-y-2">
            {asset.inclusion_bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-mText">
                <span className="w-1.5 h-1.5 rounded-full bg-mGreen mt-1.5 flex-shrink-0" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-white dark:bg-mCard rounded-3xl p-6 mb-4">
        <h3 className="text-sm font-bold text-mText mb-4">{t("Critérios de inclusão")}</h3>
        <div className="space-y-3">
          {scoreLabels.map((s) => (
            <div key={s.key} title={s.tooltip} className="cursor-help">
              <ImpactBar score={asset[s.key]} label={t(s.label)} />
            </div>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <ImpactEquivalences asset={asset} />
      </div>

      {odsGoals.length > 0 && (
        <div className="bg-white dark:bg-mCard rounded-3xl p-6 mb-4">
          <h3 className="text-sm font-bold text-mText mb-3">{t("Objetivos de Desenvolvimento Sustentável (ODS)")}</h3>
          <div className="space-y-2">
            {odsGoals.map((ods, i) => (
              <div key={i} className="flex items-start gap-3 p-2 bg-mInput rounded-xl">
                <span className="flex-shrink-0 w-7 h-7 rounded-full bg-accentPurple text-white text-xs font-bold flex items-center justify-center">
                  {ods.number}
                </span>
                <div>
                  <p className="text-xs font-semibold text-mText">{ods.name}</p>
                  {ods.contribution && <p className="text-xs text-mTextMuted mt-0.5">{ods.contribution}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <InfoBlocks asset={asset} detailedCriteria={detailedCriteria} />

      <div className="flex flex-col sm:flex-row gap-3 mt-6 mb-8">
        <Link to="/carteira" className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full bg-gradient-to-r from-accentBlue to-accentPurple text-white text-sm font-semibold hover:scale-[1.02] transition-transform">
          <Plus size={18} />
          {t("Adicionar ao plano")}
        </Link>
        <button
          onClick={() => toast({ title: t("Adicionado para comparação"), description: `${asset.name} ${t("está pronto para comparar.")}` })}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full bg-mInput text-mText text-sm font-semibold hover:opacity-80 transition-opacity"
        >
          <GitCompare size={18} />
          {t("Comparar")}
        </button>
        <button
          onClick={() => toast({ title: t("Ativo salvo"), description: `${asset.name} ${t("foi adicionado aos seus favoritos.")}` })}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full bg-mInput text-mText text-sm font-semibold hover:opacity-80 transition-opacity"
        >
          <Bookmark size={18} />
          {t("Salvar")}
        </button>
      </div>
    </>
  );
}
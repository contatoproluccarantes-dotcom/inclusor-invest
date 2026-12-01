import React, { useState, useEffect } from "react";
import { backend } from "@/api/client";
import { ChevronDown, ChevronUp, BookOpen, ShoppingCart, AlertTriangle, Check } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { getEducationForType, riskPhrases } from "@/lib/assetEducation";

const typeLabels = {
  renda_fixa: "Renda Fixa",
  renda_variavel: "Ações",
  fundos: "Fundos",
  fiis: "FIIs",
  etfs: "ETFs",
  tematicos: "Temáticos",
};

const riskLabels = { baixo: "Baixo", medio: "Médio", alto: "Alto" };
const riskColors = { baixo: "text-green-600", medio: "text-yellow-600", alto: "text-red-500" };

export default function PlanoRecommendedAssets({ portfolio, isReal }) {
  const { t } = useTranslation();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedAsset, setExpandedAsset] = useState(null);
  const [purchasedAssets, setPurchasedAssets] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        const portfolioAssets = portfolio?.assets || [];
        if (portfolioAssets.length > 0) {
          const all = await backend.entities.Asset.filter({});
          const map = all.reduce((acc, a) => { if (a.id) acc[a.id] = a; return acc; }, {});
          setAssets(portfolioAssets.map((pa) => ({ ...pa, ...(map[pa.asset_id] || {}) })));
        }
      } catch (e) {}
      setLoading(false);
    };
    load();
  }, [portfolio]);

  const totalAlloc = assets.reduce((sum, a) => sum + (a.allocation || 0), 0) || 1;

  const togglePurchased = (assetName) => {
    setPurchasedAssets((prev) => ({ ...prev, [assetName]: !prev[assetName] }));
  };

  if (loading) {
    return (
      <div className="bg-mCard rounded-3xl border border-mBorder p-6 flex justify-center py-10 mb-6">
        <div className="w-6 h-6 border-3 border-mBorder border-t-accentBlue rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6 mb-6">
      <div className="flex items-center gap-2 mb-1">
        <BookOpen size={20} className="text-accentPurple" />
        <h2 className="text-lg font-bold font-heading text-mText">{t("Carteira recomendada")}</h2>
      </div>
      <p className="text-xs text-mTextMuted mb-5">
        {isReal
          ? t("Seus ativos e o papel de cada um na estratégia")
          : t("O que a IA recomenda e por que cada ativo está no seu plano")}
      </p>

      <div className="space-y-3">
        {assets.map((a, i) => {
          const edu = getEducationForType(a.type);
          const isExpanded = expandedAsset === i;
          const isPurchased = purchasedAssets[a.asset_name || a.name];
          const weightPct = Math.round(((a.allocation || 0) / totalAlloc) * 100);
          const isVariableIncome = a.type === "renda_variavel" || a.type === "etfs" || a.type === "fiis";

          return (
            <div key={i} className={`rounded-2xl border transition-all ${isPurchased ? "border-green-300 dark:border-green-700 bg-green-50/50 dark:bg-green-900/10" : "border-mBorder bg-mInput/50"}`}>
              {/* Asset header */}
              <div className="p-4">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {isPurchased && <Check size={14} className="text-green-500 flex-shrink-0" />}
                      <p className="text-sm font-bold font-heading text-mText truncate">{a.asset_name || a.name}</p>
                    </div>
                    <p className="text-xs text-mTextMuted">{t(typeLabels[a.type] || a.type)} · {t(edu.role_in_plan)}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-lg font-bold font-heading text-mText">{weightPct}%</p>
                    <p className="text-[10px] text-mTextMuted">{t("Do plano")}</p>
                  </div>
                </div>

                {/* Quick stats */}
                <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                  <div className="rounded-xl bg-mCard dark:bg-mNav p-2 text-center">
                    <p className="text-mTextMuted text-[10px]">{t("Risco")}</p>
                    <p className={`font-bold ${riskColors[a.risk_level] || riskColors.medio}`}>{t(riskLabels[a.risk_level] || "Médio")}</p>
                  </div>
                  <div className="rounded-xl bg-mCard dark:bg-mNav p-2 text-center">
                    <p className="text-mTextMuted text-[10px]">{t("Liquidez")}</p>
                    <p className="font-bold text-mText">{edu.liquidity.includes("Alta") ? t("Alta") : edu.liquidity.includes("Varia") ? t("Variável") : t("Média")}</p>
                  </div>
                  <div className="rounded-xl bg-mCard dark:bg-mNav p-2 text-center">
                    <p className="text-mTextMuted text-[10px]">{t("Prazo")}</p>
                    <p className="font-bold text-mText">{edu.time_horizon.includes("longo") ? t("Longo") : edu.time_horizon.includes("médio") ? t("Médio") : t("Curto")}</p>
                  </div>
                </div>

                {a.justification && (
                  <div className="rounded-xl bg-mCard dark:bg-mNav p-3 mb-3">
                    <p className="text-xs text-mTextMuted leading-relaxed">
                      <span className="font-bold text-mText">{t("Por que entrou:")} </span>
                      {a.justification}
                    </p>
                  </div>
                )}

                {/* Risk alert for variable income */}
                {isVariableIncome && (
                  <div className="flex items-start gap-2 rounded-xl bg-red-50 dark:bg-red-900/20 p-2.5 mb-3">
                    <AlertTriangle size={14} className="text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-[11px] text-red-600 dark:text-red-400 leading-relaxed">
                      {t("Produto de renda variável: não há garantia de retorno. Você pode perder parte do valor investido.")}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {!isReal && (
                    <button
                      onClick={() => togglePurchased(a.asset_name || a.name)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-colors ${
                        isPurchased
                          ? "bg-green-500 text-white"
                          : "bg-mCard dark:bg-mNav text-mTextMuted border border-mBorder"
                      }`}
                    >
                      <Check size={14} />
                      {isPurchased ? t("Comprado") : t("Marcar como comprado")}
                    </button>
                  )}
                  <button
                    onClick={() => setExpandedAsset(isExpanded ? null : i)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium bg-mCard dark:bg-mNav text-mText border border-mBorder hover:bg-mInput transition-colors"
                  >
                    <ShoppingCart size={14} />
                    {t("Como investir")}
                    {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                </div>
              </div>

              {/* Education sheet */}
              {isExpanded && (
                <div className="border-t border-mBorder p-4 space-y-4 bg-mCard dark:bg-mNav rounded-b-2xl">
                  <div>
                    <p className="text-xs font-bold text-accentBlue uppercase tracking-wide mb-1">{t("1. Entenda o produto")}</p>
                    <p className="text-xs text-mText leading-relaxed">{edu.what_it_is}</p>
                    <p className="text-xs text-mTextMuted leading-relaxed mt-1">{edu.how_it_works}</p>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-accentPurple uppercase tracking-wide mb-1">{t("2. Por que está no seu plano")}</p>
                    <p className="text-xs text-mTextMuted leading-relaxed">
                      {a.justification || edu.role_in_plan}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-green-600 uppercase tracking-wide mb-1">{t("3. Como investir")}</p>
                    <p className="text-xs text-mText leading-relaxed mb-2">{edu.how_to_buy}</p>
                    <div className="space-y-1 text-xs text-mTextMuted">
                      <p><span className="font-bold text-mText">{t("Onde:")} </span>{edu.where_to_buy}</p>
                      <p><span className="font-bold text-mText">{t("Taxas:")} </span>{edu.fees}</p>
                      <p><span className="font-bold text-mText">{t("Liquidez:")} </span>{edu.liquidity}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-red-500 uppercase tracking-wide mb-1">{t("4. Riscos e o que observar")}</p>
                    <p className="text-xs text-mTextMuted leading-relaxed mb-2">{edu.risks}</p>
                    <p className="text-xs text-mTextMuted leading-relaxed mb-2">
                      <span className="font-bold text-mText">{t("Pode oscilar?")} </span>
                      {edu.can_oscillate}
                    </p>
                    <div className="space-y-1">
                      {riskPhrases.map((phrase, j) => (
                        <div key={j} className="flex items-start gap-1.5">
                          <span className="text-red-400 text-[10px] mt-0.5">⚠</span>
                          <p className="text-[11px] text-mTextMuted italic">{t(phrase)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
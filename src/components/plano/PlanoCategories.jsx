import React, { useState, useEffect } from "react";
import { backend } from "@/api/client";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const categories = [
  { type: "renda_variavel", label: "Ações", icon: "📈" },
  { type: "fiis", label: "FIIs", icon: "🏢" },
  { type: "renda_fixa", label: "Renda fixa", icon: "🔒" },
  { type: "fundos", label: "Fundos", icon: "🎯" },
  { type: "etfs", label: "ETFs", icon: "🌐" },
  { type: "tematicos", label: "Outros", icon: "✨" },
];

const contributionMap = { ate_100: 100, "100_500": 300, "500_1000": 750, acima_1000: 1500 };

export default function PlanoCategories({ portfolio, profile }) {
  const { t } = useTranslation();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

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

  const contribution = contributionMap[profile?.contribution_capacity] || 200;
  const totalInvested = portfolio?.total_invested || contribution * 12;
  const totalAlloc = assets.reduce((sum, a) => sum + (a.allocation || 0), 0) || 1;
  const fmt = (v) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });

  const categoryData = categories.map((cat) => {
    const catAssets = assets.filter((a) => a.type === cat.type);
    const alloc = catAssets.reduce((sum, a) => sum + (a.allocation || 0), 0);
    const pct = Math.round((alloc / totalAlloc) * 100);
    const catValue = Math.round(totalInvested * (alloc / totalAlloc));
    const avgPcd = catAssets.length > 0
      ? Math.round(catAssets.reduce((sum, a) => sum + (a.score_pcd || a.final_score || 0), 0) / catAssets.length)
      : 0;
    const status = avgPcd >= 70 ? t("Forte impacto") : avgPcd >= 40 ? t("Impacto médio") : avgPcd > 0 ? t("Baixo impacto") : "—";
    return { ...cat, assets: catAssets, value: catValue, pct, avgPcd, status, hasData: catAssets.length > 0 };
  });

  const sorted = [...categoryData].sort((a, b) => b.pct - a.pct);
  const featured = sorted[0];
  const rest = sorted.slice(1);

  const renderCard = (cat, isFeatured) => (
    <div key={cat.type} className={`rounded-3xl border ${cat.hasData ? "bg-mInput/50 border-mBorder" : "bg-mInput/20 border-mBorder/50 opacity-50"} ${isFeatured ? "lg:col-span-3" : ""}`}>
      <button
        onClick={() => cat.hasData && setExpanded(expanded === cat.type ? null : cat.type)}
        className={`w-full flex items-center gap-3 ${isFeatured ? "p-5" : "p-4"}`}
        disabled={!cat.hasData}
      >
        <div className={`${isFeatured ? "w-16 h-16 text-2xl" : "w-12 h-12 text-xl"} rounded-2xl bg-mCard flex items-center justify-center flex-shrink-0`}>
          {cat.icon}
        </div>
        <div className="flex-1 text-left min-w-0">
          <p className={`${isFeatured ? "text-base" : "text-sm"} font-bold font-heading text-mText`}>{t(cat.label)}</p>
          <p className="text-xs text-mTextMuted">{cat.hasData ? `${cat.assets.length} ${cat.assets.length === 1 ? t("ativo") : t("ativos")}` : t("Sem investimentos")}</p>
        </div>
        {cat.hasData && (
          <div className="text-right flex-shrink-0">
            <p className={`${isFeatured ? "text-lg" : "text-sm"} font-bold font-heading text-mText`}>{cat.pct}%</p>
            <p className="text-xs text-mTextMuted">{fmt(cat.value)}</p>
          </div>
        )}
        {cat.hasData && (expanded === cat.type
          ? <ChevronUp size={18} className="text-mTextMuted flex-shrink-0" />
          : <ChevronDown size={18} className="text-mTextMuted flex-shrink-0" />)}
      </button>

      {expanded === cat.type && cat.hasData && (
        <div className="px-4 pb-4 space-y-3">
          <div className="flex items-center gap-2 pb-3 border-b border-mBorder">
            <div className={`w-2 h-2 rounded-full ${cat.avgPcd >= 70 ? "bg-green-500" : cat.avgPcd >= 40 ? "bg-yellow-500" : "bg-gray-400"}`} />
            <p className="text-xs text-mTextMuted">{cat.status} · {t("Impacto PcD")}: {cat.avgPcd}</p>
          </div>
          {cat.assets.map((a, i) => (
            <div key={i} className="p-3 rounded-2xl bg-mCard border border-mBorder">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-bold font-heading text-mText">{a.asset_name || a.name}</p>
                <p className="text-sm font-bold font-heading text-mText">{fmt(Math.round(totalInvested * (a.allocation / totalAlloc)))}</p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <p className="text-mTextMuted">{t("Rentabilidade")}</p>
                  <p className="font-medium text-mText">{a.estimated_annual_return ? `+${a.estimated_annual_return}%` : "—"}</p>
                </div>
                <div>
                  <p className="text-mTextMuted">{t("Risco")}</p>
                  <p className="font-medium text-mText capitalize">{a.risk_level || "—"}</p>
                </div>
                <div>
                  <p className="text-mTextMuted">{t("Impacto PcD")}</p>
                  <p className="font-medium text-mText">{a.score_pcd || a.final_score || "—"}</p>
                </div>
              </div>
              {a.justification && (
                <div className="mt-2 pt-2 border-t border-mBorder">
                  <p className="text-xs text-mTextMuted">{a.justification}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="bg-mCard rounded-3xl border border-mBorder p-6 flex justify-center py-10 mb-6">
        <div className="w-6 h-6 border-3 border-mBorder border-t-accentBlue rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6 mb-6">
      <h2 className="text-lg font-bold font-heading text-mText mb-1">{t("Categorias")}</h2>
      <p className="text-xs text-mTextMuted mb-5">{t("Como seu dinheiro está dividido por tipo")}</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {featured && renderCard(featured, true)}
        {rest.map((cat) => renderCard(cat, false))}
      </div>
    </div>
  );
}
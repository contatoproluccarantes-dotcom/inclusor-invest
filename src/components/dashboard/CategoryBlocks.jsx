import React, { useState, useEffect } from "react";
import { backend } from "@/api/client";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const categories = [
  { type: "renda_variavel", label: "Ações", icon: "📈" },
  { type: "fiis", label: "FIIs", icon: "🏢" },
  { type: "renda_fixa", label: "Renda fixa", icon: "🔒" },
  { type: "fundos", label: "Fundos", icon: "🎯" },
  { type: "etfs", label: "ETFs", icon: "🌐" },
  { type: "tematicos", label: "Outros", icon: "✨" },
];

export default function CategoryBlocks({ portfolio }) {
  const { t } = useTranslation();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const portfolioAssets = portfolio?.assets || [];
        if (portfolioAssets.length > 0) {
          const all = await backend.entities.Asset.filter({});
          const map = all.reduce((acc, a) => {
            if (a.id) acc[a.id] = a;
            return acc;
          }, {});
          setAssets(portfolioAssets.map((pa) => ({ ...pa, ...(map[pa.asset_id] || {}) })));
        }
      } catch (e) {}
      setLoading(false);
    };
    load();
  }, [portfolio]);

  const totalAlloc = assets.reduce((sum, a) => sum + (a.allocation || 0), 0) || 1;

  const categoryData = categories.map((cat) => {
    const catAssets = assets.filter((a) => a.type === cat.type);
    const alloc = catAssets.reduce((sum, a) => sum + (a.allocation || 0), 0);
    const avgPcd =
      catAssets.length > 0
        ? Math.round(catAssets.reduce((sum, a) => sum + (a.score_pcd || a.final_score || 0), 0) / catAssets.length)
        : 0;
    return {
      ...cat,
      value: Math.round((alloc / totalAlloc) * 100),
      pcdScore: avgPcd,
      hasData: catAssets.length > 0,
    };
  });

  if (loading) {
    return (
      <div className="bg-mCard rounded-3xl border border-mBorder p-6 flex justify-center py-10">
        <div className="w-6 h-6 border-3 border-mBorder border-t-accentBlue rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6">
      <h2 className="text-lg font-bold font-heading text-mText mb-1">{t("Como seu dinheiro está dividido")}</h2>
      <p className="text-xs text-mTextMuted mb-5">{t("Distribuição por tipo de investimento")}</p>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {categoryData.map((cat) => (
          <div
            key={cat.type}
            className={`rounded-3xl border p-4 ${
              cat.hasData ? "bg-mInput/50 border-mBorder" : "bg-mInput/20 border-mBorder/50 opacity-50"
            }`}
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-10 h-10 rounded-2xl bg-mCard flex items-center justify-center text-lg">
                {cat.icon}
              </div>
              <p className="text-sm font-bold font-heading text-mText">{t(cat.label)}</p>
            </div>
            <p className="text-xl font-bold font-heading text-mText">{cat.value}%</p>
            <p className="text-xs text-mTextMuted">{t("da sua carteira")}</p>
            {cat.hasData && cat.pcdScore > 0 && (
              <div className="mt-2 flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <p className="text-xs text-mTextMuted">{t("Impacto PcD")}: {cat.pcdScore}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
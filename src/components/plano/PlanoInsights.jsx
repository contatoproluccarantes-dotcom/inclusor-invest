import React, { useState, useEffect } from "react";
import { backend } from "@/api/client";
import { Link } from "react-router-dom";
import { CheckCircle2, AlertTriangle, Layers, ArrowRight, Sparkles } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const typeLabels = {
  renda_variavel: "ações", fiis: "FIIs", renda_fixa: "renda fixa",
  fundos: "fundos", etfs: "ETFs", tematicos: "outros",
};

export default function PlanoInsights({ portfolio }) {
  const { t } = useTranslation();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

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

  if (loading) return null;

  const totalAlloc = assets.reduce((sum, a) => sum + (a.allocation || 0), 0) || 1;
  const byType = {};
  assets.forEach((a) => {
    if (!byType[a.type]) byType[a.type] = [];
    byType[a.type].push(a);
  });

  const strongPoints = [];
  const weakPoints = [];
  const concentration = [];

  Object.entries(byType).forEach(([type, typeAssets]) => {
    const alloc = typeAssets.reduce((s, a) => s + (a.allocation || 0), 0);
    const pct = (alloc / totalAlloc) * 100;
    const avgPcd = typeAssets.reduce((s, a) => s + (a.score_pcd || a.final_score || 0), 0) / typeAssets.length;
    const label = t(typeLabels[type] || type);

    if (avgPcd >= 70) strongPoints.push(`${typeAssets.length} ${label} ${t("com alto impacto PcD")}`);
    if (avgPcd < 40 && avgPcd > 0) {
      const phrase = `${label} ${t("com baixo impacto PcD")}`;
      weakPoints.push(phrase.charAt(0).toUpperCase() + phrase.slice(1));
    }
    if (pct > 40) concentration.push(`${pct.toFixed(0)}% ${t("concentrado em")} ${label}`);
  });

  const diversificationLevel = assets.length >= 5 ? t("boa") : assets.length >= 3 ? t("média") : t("baixa");
  const topAsset = [...assets].sort((a, b) => (b.final_score || 0) - (a.final_score || 0))[0];

  const insights = [
    { icon: CheckCircle2, color: "text-green-500", title: t("O que está forte"), items: strongPoints.length > 0 ? strongPoints : [t("Sua carteira tem boas opções de impacto")] },
    { icon: AlertTriangle, color: "text-yellow-500", title: t("O que está fraco"), items: weakPoints.length > 0 ? weakPoints : [t("Tudo dentro do esperado")] },
    { icon: Layers, color: "text-accentBlue", title: t("Concentração"), items: concentration.length > 0 ? concentration : [`${t("Diversificação")} ${diversificationLevel}`] },
  ];

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6 mb-6">
      <div className="flex items-center gap-2 mb-5">
        <Sparkles size={18} className="text-accentPurple" />
        <h2 className="text-lg font-bold font-heading text-mText">{t("Análise da IA")}</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
        {insights.map((ins, i) => {
          const Icon = ins.icon;
          return (
            <div key={i} className="rounded-2xl bg-mInput/50 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Icon size={16} className={ins.color} />
                <p className="text-xs font-bold font-heading text-mText uppercase tracking-wide">{ins.title}</p>
              </div>
              <ul className="space-y-1.5">
                {ins.items.map((item, j) => (
                  <li key={j} className="text-xs text-mTextMuted flex items-start gap-2">
                    <span className="mt-0.5">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {topAsset && (
        <div className="rounded-2xl bg-gradient-to-br from-accentBlue/10 to-accentPurple/10 p-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold font-heading text-mText uppercase tracking-wide mb-1">{t("Próxima sugestão")}</p>
            <p className="text-sm font-bold font-heading text-mText truncate">{topAsset.asset_name || topAsset.name}</p>
            <p className="text-xs text-mTextMuted mt-0.5 truncate">{topAsset.simple_description || topAsset.justification}</p>
          </div>
          <Link to="/descobrir" className="flex items-center gap-1 text-sm font-medium text-accentBlue flex-shrink-0">
            {t("Ver")} <ArrowRight size={14} />
          </Link>
        </div>
      )}
    </div>
  );
}
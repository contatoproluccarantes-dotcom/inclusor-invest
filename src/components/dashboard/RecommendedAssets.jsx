import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { backend } from "@/api/client";
import { ArrowRight, ShieldCheck } from "lucide-react";

const recommendationLabels = {
  recomendada_prioridade: { label: "Recomendada", color: "text-green-600" },
  recomendado_cautela: { label: "Com Cautela", color: "text-yellow-600" },
  nao_recomendado: { label: "Não Recomendada", color: "text-red-500" },
};

export default function RecommendedAssets({ portfolio }) {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const portfolioAssets = portfolio?.assets || [];
        const ids = portfolioAssets.map((a) => a.asset_id).filter(Boolean);
        let assetMap = {};
        if (ids.length > 0) {
          const allAssets = await backend.entities.Asset.filter({});
          assetMap = allAssets.reduce((acc, a) => {
            if (a.id) acc[a.id] = a;
            return acc;
          }, {});
        }
        const merged = portfolioAssets.map((pa) => {
          const full = assetMap[pa.asset_id] || {};
          return { ...pa, ...full };
        }).slice(0, 4);
        setAssets(merged);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [portfolio]);

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6 lg:col-span-2">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg font-bold font-heading text-mText">Ativos Recomendados</h2>
          <p className="text-xs text-mTextMuted mt-0.5">Composição da sua carteira personalizada</p>
        </div>
        <Link to="/carteira" className="text-sm font-medium text-accentBlue flex items-center gap-1 flex-shrink-0">
          Ver tudo <ArrowRight size={14} />
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-3 border-mBorder border-t-accentBlue rounded-full animate-spin" />
        </div>
      ) : assets.length > 0 ? (
        <div className="flex flex-col gap-3">
          {assets.map((a, i) => {
            const rec = recommendationLabels[a.recommendation] || {};
            return (
              <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-mInput/50 hover:bg-mInput transition-colors">
                <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg, #3B82F6, #8B5CF6)" }}>
                  <ShieldCheck size={20} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold font-heading text-mText truncate">{a.asset_name || a.name}</p>
                  {a.justification && (
                    <p className="text-xs text-mTextMuted truncate mt-0.5">{a.justification}</p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className="text-sm font-bold font-heading text-mText">{a.allocation}%</span>
                  {a.final_score != null && (
                    <span className="text-xs text-mTextMuted">Score: {a.final_score}</span>
                  )}
                </div>
                {rec.label && (
                  <span className={`text-xs font-semibold hidden sm:block ${rec.color}`}>{rec.label}</span>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-10">
          <p className="text-sm text-mTextMuted">Sua carteira ainda está sendo montada.</p>
          <Link to="/chat" className="inline-block mt-3 text-sm font-medium text-accentBlue">
            Conversar com a IA
          </Link>
        </div>
      )}
    </div>
  );
}
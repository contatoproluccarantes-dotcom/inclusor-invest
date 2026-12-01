import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { backend } from "@/api/client";
import { ArrowRight } from "lucide-react";

export default function WhereMoneyGoes({ portfolio }) {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        let list = [];
        const portfolioAssets = portfolio?.assets || [];
        if (portfolioAssets.length > 0) {
          const allAssets = await backend.entities.Asset.filter({});
          const assetMap = allAssets.reduce((acc, a) => {
            if (a.id) acc[a.id] = a;
            return acc;
          }, {});
          list = portfolioAssets
            .map((pa) => ({ ...pa, ...(assetMap[pa.asset_id] || {}) }))
            .filter((a) => a.classification !== "vermelha")
            .slice(0, 3);
        }
        if (list.length === 0) {
          const all = await backend.entities.Asset.filter({});
          list = all
            .filter((a) => a.classification !== "vermelha")
            .sort((a, b) => (b.final_score || 0) - (a.final_score || 0))
            .slice(0, 3);
        }
        setAssets(list);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [portfolio]);

  const dotClass = {
    verde: "bg-green-500",
    amarela: "bg-gray-400",
  };

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6">
      <h2 className="text-lg font-bold font-heading text-mText mb-1">Onde seu dinheiro vai</h2>
      <p className="text-xs text-mTextMuted mb-5">As principais sugestões pro seu perfil</p>

      {loading ? (
        <div className="flex justify-center py-6">
          <div className="w-6 h-6 border-3 border-mBorder border-t-accentBlue rounded-full animate-spin" />
        </div>
      ) : assets.length > 0 ? (
        <>
          <div className="flex flex-col gap-3">
            {assets.map((a, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-mInput/50">
                <div className={`w-3 h-3 rounded-full flex-shrink-0 ${dotClass[a.classification] || "bg-gray-400"}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold font-heading text-mText truncate">{a.asset_name || a.name}</p>
                  <p className="text-xs text-mTextMuted truncate">{a.simple_description || a.description || "Fundo ou empresa inclusiva"}</p>
                </div>
              </div>
            ))}
          </div>
          <Link to="/descobrir" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accentBlue">
            Ver todas as sugestões <ArrowRight size={14} />
          </Link>
        </>
      ) : (
        <p className="text-sm text-mTextMuted text-center py-6">Suas sugestões estão sendo preparadas.</p>
      )}
    </div>
  );
}
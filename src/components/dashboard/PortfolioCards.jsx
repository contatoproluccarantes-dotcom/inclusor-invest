import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const gradients = [
  "linear-gradient(135deg, #3B82F6, #8B5CF6)",
  "linear-gradient(135deg, #6b38d4, #adc6ff)",
  "linear-gradient(135deg, #0058be, #3B82F6)",
];

export default function PortfolioCards({ portfolio }) {
  const assets = (portfolio?.assets || []).slice(0, 3);

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6 lg:col-span-2">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold font-heading text-mText">Destaques da Carteira</h2>
        <Link to="/carteira" className="text-sm font-medium text-accentBlue flex items-center gap-1">
          Detalhes <ArrowRight size={14} />
        </Link>
      </div>
      {assets.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {assets.map((a, i) => (
            <div key={i} className="rounded-3xl p-5 text-white flex flex-col justify-between min-h-[140px]" style={{ background: gradients[i % gradients.length] }}>
              <div>
                <p className="text-xs opacity-80">{a.allocation}% da carteira</p>
                <p className="text-base font-bold font-heading mt-1 leading-tight">{a.asset_name}</p>
              </div>
              <p className="text-xs opacity-70 mt-3 line-clamp-2">{a.justification}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-10">
          <p className="text-sm text-mTextMuted">Sua carteira está sendo montada.</p>
          <Link to="/chat" className="inline-block mt-3 text-sm font-medium text-accentBlue">Conversar com a IA</Link>
        </div>
      )}
    </div>
  );
}
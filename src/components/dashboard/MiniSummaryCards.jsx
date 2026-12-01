import React from "react";
import { Heart, TrendingUp } from "lucide-react";

const contributionMap = {
  ate_100: 100,
  100_500: 300,
  500_1000: 750,
  acima_1000: 1500,
};

export default function MiniSummaryCards({ profile, portfolio }) {
  const contribution = contributionMap[profile?.contribution_capacity] || 200;
  const annualReturnPct = portfolio?.expected_return || "10% ao ano";
  const greenCount = (portfolio?.assets || []).filter((a) => a.classification === "verde").length;
  const peopleSupported = Math.max(1, Math.round((contribution * 12) / 3000 * Math.max(greenCount, 1)));

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="bg-mCard rounded-3xl border border-mBorder p-5">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp size={18} className="text-accentBlue" />
          <p className="text-xs text-mTextMuted font-medium">Rendimento estimado</p>
        </div>
        <p className="text-xl font-bold font-heading text-mText">{annualReturnPct}</p>
        <p className="text-xs text-mTextMuted mt-1">quanto seu dinheiro cresce por ano.</p>
      </div>
      <div className="bg-mCard rounded-3xl border border-mBorder p-5">
        <div className="flex items-center gap-2 mb-2">
          <Heart size={18} className="text-accentPurple" />
          <p className="text-xs text-mTextMuted font-medium">Impacto estimado</p>
        </div>
        <p className="text-xl font-bold font-heading text-mText">{peopleSupported}</p>
        <p className="text-xs text-mTextMuted mt-1">pessoas com deficiência apoiadas indiretamente pelo seu investimento.</p>
      </div>
    </div>
  );
}
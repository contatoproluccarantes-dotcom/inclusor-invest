import React, { useState, useMemo, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { backend } from "@/api/client";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const periodOptions = [
  { label: "1M", months: 1 },
  { label: "3M", months: 3 },
  { label: "6M", months: 6 },
  { label: "1A", months: 12 },
  { label: "Total", months: 60 },
];

const contributionMap = {
  ate_100: 100,
  100_500: 300,
  500_1000: 750,
  acima_1000: 1500,
};

export default function GrowthChart({ profile, portfolio }) {
  const { t } = useTranslation();
  const [period, setPeriod] = useState(12);
  const [assets, setAssets] = useState([]);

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
    };
    load();
  }, [portfolio]);

  const weightedReturn = useMemo(() => {
    const totalAlloc = assets.reduce((sum, a) => sum + (a.allocation || 0), 0);
    if (totalAlloc === 0) return 0.10;
    const weighted = assets.reduce((sum, a) => {
      const rate = (a.estimated_annual_return || 10) / 100;
      return sum + rate * (a.allocation / totalAlloc);
    }, 0);
    return weighted;
  }, [assets]);

  const data = useMemo(() => {
    const contribution = contributionMap[profile?.contribution_capacity] || 200;
    const monthlyRate = weightedReturn / 12;
    const points = [];
    let total = 0;
    for (let m = 0; m <= period; m++) {
      points.push({
        m,
        label: m === 0 ? t("Hoje") : m % 12 === 0 ? `${m / 12}a` : `${m}m`,
        value: Math.round(total),
      });
      total = total * (1 + monthlyRate) + contribution;
    }
    return points;
  }, [period, profile?.contribution_capacity, weightedReturn]);

  const finalValue = data[data.length - 1]?.value || 0;
  const formatted = finalValue.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
  const returnPct = (weightedReturn * 100).toFixed(1);

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6">
      <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-bold font-heading text-mText">{t("Seu dinheiro crescendo")}</h2>
          <p className="text-sm text-mTextMuted mt-0.5">{t("É quanto você teria se começasse hoje.")}</p>
        </div>
        <div className="flex gap-1 bg-mInput rounded-full p-1">
          {periodOptions.map((opt) => (
            <button
              key={opt.months}
              onClick={() => setPeriod(opt.months)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                period === opt.months ? "bg-mGreen text-onAccent" : "text-mTextMuted"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-baseline gap-3 mb-4">
        <p className="text-2xl font-bold font-heading text-mText">{formatted}</p>
        <p className="text-xs text-mTextMuted">{t("projeção realista a")} ~{returnPct}% {t("ao ano")}</p>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: -25 }}>
          <defs>
            <linearGradient id="growthGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
          <Tooltip
            contentStyle={{ background: "var(--m-card)", border: "1px solid var(--m-border)", borderRadius: 16, fontSize: 12 }}
            labelStyle={{ color: "var(--m-text-muted)" }}
            formatter={(v) => [Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 }), t("Você teria")]}
          />
          <Area type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2.5} fill="url(#growthGradient)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
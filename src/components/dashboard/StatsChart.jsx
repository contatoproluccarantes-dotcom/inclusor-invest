import React, { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell } from "recharts";
import { ArrowUpLeft, ArrowDownRight } from "lucide-react";

const weeklyData = [
  { day: "Seg", value: 4200 },
  { day: "Ter", value: 3800 },
  { day: "Qua", value: 5100 },
  { day: "Qui", value: 4600 },
  { day: "Sex", value: 5800 },
  { day: "Sáb", value: 3200 },
  { day: "Dom", value: 2900 },
];

const monthlyData = [
  { day: "Jan", value: 15200 },
  { day: "Fev", value: 18400 },
  { day: "Mar", value: 14100 },
  { day: "Abr", value: 19600 },
  { day: "Mai", value: 22300 },
  { day: "Jun", value: 17800 },
  { day: "Jul", value: 24500 },
];

export default function StatsChart() {
  const [period, setPeriod] = useState("weekly");
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const check = () => setIsDark(document.documentElement.classList.contains("dark"));
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const data = period === "weekly" ? weeklyData : monthlyData;
  const darkColor = isDark ? "#e0e3e5" : "#191c1e";

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6 lg:col-span-2">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold font-heading text-mText">Estatísticas</h2>
        <div className="flex bg-mInput rounded-full p-1">
          <button
            onClick={() => setPeriod("weekly")}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${period === "weekly" ? "bg-black dark:bg-mGreen text-white dark:text-onAccent" : "text-mTextMuted"}`}
          >
            Semanal
          </button>
          <button
            onClick={() => setPeriod("monthly")}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${period === "monthly" ? "bg-black dark:bg-mGreen text-white dark:text-onAccent" : "text-mTextMuted"}`}
          >
            Mensal
          </button>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} barCategoryGap="25%">
          <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: isDark ? "#cbc4cf" : "#424754" }} />
          <Bar dataKey="value" radius={[12, 12, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={i % 2 === 0 ? darkColor : "#3B82F6"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-2 gap-4 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-mInput flex items-center justify-center">
            <ArrowUpLeft size={16} className="text-accentBlue" />
          </div>
          <div>
            <p className="text-xs text-mTextMuted">Entradas</p>
            <p className="text-lg font-bold font-heading text-mText">R$ 7.432</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-mInput flex items-center justify-center">
            <ArrowDownRight size={16} className="text-mPurple" />
          </div>
          <div>
            <p className="text-xs text-mTextMuted">Saídas</p>
            <p className="text-lg font-bold font-heading text-mText">R$ 4.204</p>
          </div>
        </div>
      </div>
    </div>
  );
}
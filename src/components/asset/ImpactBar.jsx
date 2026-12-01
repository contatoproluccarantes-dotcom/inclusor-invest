import React from "react";

export default function ImpactBar({ score, label, color }) {
  const pct = Math.min(100, Math.max(0, (score ?? 0)));
  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-xs text-mTextMuted">{label}</span>
        <span className="text-xs font-bold text-mText">{score ?? "—"}</span>
      </div>
      <div className="w-full h-2 bg-mInput rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color || "bg-mGreen"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
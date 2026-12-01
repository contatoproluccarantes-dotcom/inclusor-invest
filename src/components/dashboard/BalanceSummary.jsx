import React from "react";
import { TrendingUp } from "lucide-react";

export default function BalanceSummary({ portfolio }) {
  const balance = portfolio?.total_value || 12450;
  const formatted = Number(balance).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6">
      <div className="flex items-center gap-2 mb-1">
        <p className="text-xs text-mTextMuted font-mono uppercase tracking-wider">Patrimônio Total</p>
      </div>
      <p className="text-[2.5rem] font-bold font-heading text-mText tracking-tight leading-none">{formatted}</p>
      <div className="flex items-center gap-1.5 mt-3">
        <TrendingUp size={16} className="text-accentBlue" />
        <p className="text-sm font-medium text-accentBlue">+8,2% no mês</p>
      </div>
      <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-mBorder">
        <div>
          <p className="text-xs text-mTextMuted mb-1">Retorno Esperado</p>
          <p className="text-lg font-bold font-heading text-mText">{portfolio?.expected_return || "—"}</p>
        </div>
        <div>
          <p className="text-xs text-mTextMuted mb-1">Nível de Risco</p>
          <p className="text-lg font-bold font-heading text-mText capitalize">{portfolio?.risk_level || "—"}</p>
        </div>
      </div>
    </div>
  );
}
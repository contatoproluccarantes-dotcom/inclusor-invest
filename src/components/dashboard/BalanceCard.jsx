import React from "react";
import { Link } from "react-router-dom";
import { Wallet, MessageCircle, Compass, BookOpen } from "lucide-react";

const actions = [
  { icon: Wallet, label: "Carteira", to: "/carteira" },
  { icon: MessageCircle, label: "Conversar", to: "/chat" },
  { icon: Compass, label: "Descobrir", to: "/descobrir" },
  { icon: BookOpen, label: "Aprender", to: "/como-funciona" },
];

export default function BalanceCard({ portfolio }) {
  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6">
      <p className="text-xs text-mTextMuted font-mono uppercase tracking-wider">Patrimônio</p>
      <p className="text-[2.5rem] font-bold font-heading text-mText mt-1 tracking-tight leading-none">R$ 12.450</p>
      <div className="grid grid-cols-3 gap-3 mt-5">
        <div>
          <p className="text-xs text-mTextMuted">Score PcD</p>
          <p className="text-lg font-bold font-heading text-mText">{portfolio?.pcd_score ?? "—"}</p>
        </div>
        <div>
          <p className="text-xs text-mTextMuted">Risco</p>
          <p className="text-lg font-bold font-heading text-mText capitalize">{portfolio?.risk_level ?? "—"}</p>
        </div>
        <div>
          <p className="text-xs text-mTextMuted">Retorno</p>
          <p className="text-lg font-bold font-heading text-mText">{portfolio?.expected_return ?? "—"}</p>
        </div>
      </div>
      <div className="flex items-center gap-3 mt-6">
        {actions.map((a) => (
          <Link key={a.label} to={a.to}>
            <button className="w-11 h-11 rounded-full bg-black dark:bg-mGreen flex items-center justify-center hover:scale-110 transition-transform" title={a.label}>
              <a.icon size={18} className="text-white dark:text-onAccent" />
            </button>
          </Link>
        ))}
      </div>
    </div>
  );
}
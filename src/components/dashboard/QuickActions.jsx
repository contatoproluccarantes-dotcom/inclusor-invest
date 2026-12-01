import React from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Compass, BookOpen, Trophy } from "lucide-react";

const actions = [
  { icon: MessageCircle, label: "Conversar com IA", to: "/chat" },
  { icon: Compass, label: "Descobrir ativos", to: "/descobrir" },
  { icon: BookOpen, label: "Como funciona", to: "/como-funciona" },
  { icon: Trophy, label: "Conquistas", to: "/conquistas" },
];

export default function QuickActions() {
  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6">
      <h2 className="text-lg font-bold font-heading text-mText mb-4">Ações Rápidas</h2>
      <div className="flex flex-col gap-3">
        {actions.map((a) => (
          <Link key={a.label} to={a.to}>
            <div className="flex items-center gap-3 p-3 rounded-2xl hover:bg-mInput transition-colors cursor-pointer">
              <div className="w-10 h-10 rounded-full bg-mInput flex items-center justify-center flex-shrink-0">
                <a.icon size={18} className="text-accentBlue" />
              </div>
              <span className="text-sm font-medium text-mText">{a.label}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
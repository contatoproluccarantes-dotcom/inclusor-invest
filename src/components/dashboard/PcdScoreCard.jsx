import React from "react";
import { Heart, Users, Eye } from "lucide-react";

export default function PcdScoreCard({ portfolio }) {
  const score = portfolio?.pcd_score ?? 0;
  const totalScore = portfolio?.total_score ?? 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6">
      <h2 className="text-lg font-bold font-heading text-mText mb-1">Score de Impacto PcD</h2>
      <p className="text-xs text-mTextMuted mb-6">Impacto verificado em inclusão</p>

      <div className="flex items-center justify-center mb-6">
        <div className="relative w-32 h-32">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r={radius} fill="none" stroke="currentColor" className="text-mInput" strokeWidth="10" />
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="url(#pcdGradient)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
            <defs>
              <linearGradient id="pcdGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#8B5CF6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold font-heading text-mText">{score}</span>
            <span className="text-xs text-mTextMuted">de 100</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Heart size={14} className="text-accentBlue" />
            <span className="text-mText">Score Final</span>
          </div>
          <span className="font-bold font-heading text-mText">{totalScore}</span>
        </div>
        <div className="h-2 rounded-full bg-mInput overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${totalScore}%`, background: "linear-gradient(90deg, #3B82F6, #8B5CF6)" }} />
        </div>
        <div className="grid grid-cols-2 gap-3 pt-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-mInput flex items-center justify-center flex-shrink-0">
              <Users size={14} className="text-accentBlue" />
            </div>
            <div>
              <p className="text-xs text-mTextMuted">Empregabilidade</p>
              <p className="text-sm font-bold font-heading text-mText">35%</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-mInput flex items-center justify-center flex-shrink-0">
              <Eye size={14} className="text-accentBlue" />
            </div>
            <div>
              <p className="text-xs text-mTextMuted">Acessibilidade</p>
              <p className="text-sm font-bold font-heading text-mText">15%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
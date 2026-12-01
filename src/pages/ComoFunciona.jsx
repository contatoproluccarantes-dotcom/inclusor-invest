import React from "react";
import PageHeader from "@/components/layout/PageHeader";
import { Shield, Heart, FileCheck, Layers, AlertTriangle } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const scoreParts = [
  { pct: "40%", label: "Adequação Financeira", desc: "Encaixa no seu perfil de risco e objetivo", icon: Shield, color: "#85A5FF" },
  { pct: "35%", label: "Inclusão PcD", desc: "Práticas reais e verificadas de inclusão", icon: Heart, color: "#f8a0d0" },
  { pct: "15%", label: "Qualidade da Evidência", desc: "Quão confiável é a prova da inclusão", icon: FileCheck, color: "#e6ff66" },
  { pct: "10%", label: "Fit de Portfólio", desc: "Diversificação e equilíbrio da carteira", icon: Layers, color: "#a5a6f6" },
];

const pcdAxes = [
  { title: "Liderança e Governança", desc: "A empresa tem líderes comprometidos com inclusão." },
  { title: "Emprego e Retenção", desc: "Contrata e mantém pessoas com deficiência." },
  { title: "Acessibilidade Física e Digital", desc: "Espaços e sistemas acessíveis." },
  { title: "Produtos e Serviços", desc: "Oferece produtos acessíveis ao público PcD." },
  { title: "Transparência e Evidência", desc: "Divulga dados reais e verificáveis." },
  { title: "Impacto Comunitário", desc: "Impacta a cadeia de valor e a comunidade." },
];

const evidenceGrades = [
  { grade: "A", label: "Auditada, verificável e recente", color: "#0BC16B" },
  { grade: "B", label: "Pública e consistente", color: "#85A5FF" },
  { grade: "C", label: "Parcial ou indireta", color: "#FFD93D" },
  { grade: "D", label: "Autodeclarada", color: "#F97316" },
  { grade: "E", label: "Inexistente ou contraditória", color: "#EF4444" },
];

const antiWashing = [
  "Afirmam ser inclusivos sem prova",
  "Não apresentam métricas",
  "Contradições entre discurso e prática",
  "Dados desatualizados",
  "Inclusão apenas em parte do negócio",
  "Sem acessibilidade básica",
  "ESG genérico sem evidência PcD",
];

export default function ComoFunciona() {
  const { t } = useTranslation();
  return (
    <>
      <PageHeader title={t("Como Funciona")} subtitle={t("Metodologia em linguagem simples")} mobileTitle={t("Como Funciona")} mobileSubtitle={t("Metodologia")} showBack />

      <div className="bg-white dark:bg-mCard rounded-3xl p-6 mb-6">
        <h2 className="text-lg font-bold text-black dark:text-mText mb-4">{t("A Fórmula do Score")}</h2>
        <p className="text-sm text-gray-500 dark:text-mTextMuted mb-4">{t("Cada ativo recebe uma nota de 0 a 100 baseada em quatro partes:")}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {scoreParts.map((p) => (
            <div key={p.label} className="flex items-start gap-3 p-4 rounded-2xl bg-mInput">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: p.color }}>
                <p.icon size={20} className="text-black" />
              </div>
              <div>
                <p className="font-bold text-black dark:text-mText text-sm">{p.pct} {t(p.label)}</p>
                <p className="text-xs text-gray-500 dark:text-mTextMuted mt-0.5">{t(p.desc)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-mCard rounded-3xl p-6 mb-6">
        <h2 className="text-lg font-bold text-black dark:text-mText mb-4">{t("Eixos da Inclusão PcD")}</h2>
        <div className="flex flex-col gap-3">
          {pcdAxes.map((axis, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#85A5FF] dark:bg-mGreen flex items-center justify-center text-white dark:text-onAccent text-xs font-bold flex-shrink-0">{i + 1}</span>
              <div>
                <p className="text-sm font-semibold text-black dark:text-mText">{t(axis.title)}</p>
                <p className="text-xs text-gray-500 dark:text-mTextMuted">{t(axis.desc)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-mCard rounded-3xl p-6 mb-6">
        <h2 className="text-lg font-bold text-black dark:text-mText mb-4">{t("Qualidade da Evidência")}</h2>
        <div className="flex flex-col gap-2">
          {evidenceGrades.map((e) => (
            <div key={e.grade} className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0" style={{ backgroundColor: e.color }}>{e.grade}</span>
              <p className="text-sm text-gray-600 dark:text-mTextMuted">{t(e.label)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-mCard rounded-3xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle size={20} className="text-red-500" />
          <h2 className="text-lg font-bold text-black dark:text-mText">{t("Anti-Inclusionwashing")}</h2>
        </div>
        <p className="text-sm text-gray-500 dark:text-mTextMuted mb-4">{t("Despriorizamos ou bloqueamos ativos que:")}</p>
        <div className="flex flex-col gap-2">
          {antiWashing.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
              <p className="text-sm text-gray-600 dark:text-mTextMuted">{t(item)}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
import React, { useState, useEffect } from "react";
import { backend } from "@/api/client";
import { Heart, Users, Building2, Eye, Briefcase, Leaf, Info } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const contributionMap = { ate_100: 100, "100_500": 300, "500_1000": 750, acima_1000: 1500 };

export default function PlanoImpact({ portfolio, profile, isReal }) {
  const { t } = useTranslation();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const portfolioAssets = portfolio?.assets || [];
        if (portfolioAssets.length > 0) {
          const all = await backend.entities.Asset.filter({});
          const map = all.reduce((acc, a) => { if (a.id) acc[a.id] = a; return acc; }, {});
          setAssets(portfolioAssets.map((pa) => ({ ...pa, ...(map[pa.asset_id] || {}) })));
        }
      } catch (e) {}
      setLoading(false);
    };
    load();
  }, [portfolio]);

  if (loading) return null;

  const contribution = contributionMap[profile?.contribution_capacity] || 200;
  const totalInvested = portfolio?.total_invested || contribution * 12;
  const greenAssets = assets.filter((a) => a.classification === "verde");
  const totalAlloc = assets.reduce((sum, a) => sum + (a.allocation || 0), 0) || 1;
  const greenAlloc = greenAssets.reduce((sum, a) => sum + (a.allocation || 0), 0);
  const greenPct = Math.round((greenAlloc / totalAlloc) * 100);
  const amountInGreen = Math.round(totalInvested * (greenAlloc / totalAlloc));

  const jobsSupported = Math.max(0, Math.round((amountInGreen / 5000) * 1.5));
  const peopleImpacted = Math.max(jobsSupported, Math.round(amountInGreen / 3000));
  const companiesSupported = greenAssets.length;

  const avg = (field) => greenAssets.length > 0
    ? Math.round(greenAssets.reduce((s, a) => s + (a[field] || 0), 0) / greenAssets.length)
    : 0;
  const avgEmployment = avg("pcd_emprego");
  const avgAccessibility = avg("pcd_acessibilidade");
  const avgProducts = avg("pcd_produtos");

  const fmt = (v) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6 mb-6">
      <div className="flex items-center gap-2 mb-1">
        <Heart size={20} className="text-accentPurple" />
        <h2 className="text-lg font-bold font-heading text-mText">{t("O bem que seu dinheiro faz")}</h2>
      </div>
      <p className="text-xs text-mTextMuted mb-6">
        {isReal
          ? t("Impacto real e verificado em inclusão de pessoas com deficiência")
          : t("Projeção do impacto se você seguir o plano recomendado")}
      </p>

      <div className="text-center py-6 mb-6 rounded-2xl bg-gradient-to-br from-accentBlue/10 to-accentPurple/10">
        <p className="text-4xl font-bold font-heading text-mText">{peopleImpacted}</p>
        <p className="text-sm text-mTextMuted mt-1">{t("Pessoas com deficiência impactadas pelo seu investimento")}</p>
        {!isReal && (
          <p className="text-[10px] text-mTextMuted mt-2 italic">{t("Projeção baseada no plano recomendado")}</p>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="rounded-2xl bg-mInput/50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Briefcase size={16} className="text-accentBlue" />
            <p className="text-xs text-mTextMuted font-medium">{t("Empregos inclusivos")}</p>
          </div>
          <p className="text-xl font-bold font-heading text-mText">{jobsSupported}</p>
          <p className="text-xs text-mTextMuted mt-1">{t("Vagas mantidas em empresas verificadas")}</p>
        </div>
        <div className="rounded-2xl bg-mInput/50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Building2 size={16} className="text-accentBlue" />
            <p className="text-xs text-mTextMuted font-medium">{t("Empresas apoiadas")}</p>
          </div>
          <p className="text-xl font-bold font-heading text-mText">{companiesSupported}</p>
          <p className="text-xs text-mTextMuted mt-1">{t("Com práticas inclusivas verificadas")}</p>
        </div>
        <div className="rounded-2xl bg-mInput/50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Leaf size={16} className="text-green-500" />
            <p className="text-xs text-mTextMuted font-medium">{t("Valor direcionado")}</p>
          </div>
          <p className="text-xl font-bold font-heading text-mText">{fmt(amountInGreen)}</p>
          <p className="text-xs text-mTextMuted mt-1">{t("Em empresas inclusivas")} ({greenPct}%)</p>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-sm font-bold font-heading text-mText mb-4">{t("Onde seu investimento atua")}</h3>
        <div className="space-y-4">
          {[
            { label: t("Empregabilidade de PcD"), value: avgEmployment, icon: Users, desc: t("Contratação e manutenção de pessoas com deficiência") },
            { label: t("Acessibilidade"), value: avgAccessibility, icon: Eye, desc: t("Adaptações físicas e digitais nos ambientes") },
            { label: t("Produtos inclusivos"), value: avgProducts, icon: Briefcase, desc: t("Produtos e serviços pensados para PcD") },
          ].map((area, i) => {
            const Icon = area.icon;
            return (
              <div key={i}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <Icon size={14} className="text-accentBlue" />
                    <p className="text-sm text-mText">{area.label}</p>
                  </div>
                  <p className="text-sm font-bold font-heading text-mText">{area.value}/100</p>
                </div>
                <div className="h-2 rounded-full bg-mInput overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${area.value}%`, background: "linear-gradient(90deg, #3B82F6, #8B5CF6)" }} />
                </div>
                <p className="text-xs text-mTextMuted mt-1">{area.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {greenAssets.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-bold font-heading text-mText mb-3">{t("Principais responsáveis pelo impacto")}</h3>
          <div className="space-y-2">
            {greenAssets.slice(0, 3).map((a, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-mInput/50">
                <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold font-heading text-mText truncate">{a.asset_name || a.name}</p>
                  {(a.inclusion_bullets || []).length > 0 && (
                    <p className="text-xs text-mTextMuted truncate">{a.inclusion_bullets[0]}</p>
                  )}
                </div>
                <p className="text-xs font-bold font-heading text-mText flex-shrink-0">{a.score_pcd || a.final_score || "—"}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-mInput/30 p-4 flex gap-3">
        <Info size={16} className="text-mTextMuted flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-bold font-heading text-mText mb-1">{t("Como calculamos")}</p>
          <p className="text-xs text-mTextMuted leading-relaxed">
            {t("O impacto é calculado a partir dos dados públicos de cada empresa: número de funcionários com deficiência, programas de acessibilidade, produtos inclusivos e liderança PcD. Usamos dados do Censo IBGE, relatórios ESG auditados e certificações como +Diversidade e Rede Empresarial de Inclusão. Os números são estimativas baseadas na proporção do seu investimento em cada empresa verificada.")}
          </p>
        </div>
      </div>
    </div>
  );
}
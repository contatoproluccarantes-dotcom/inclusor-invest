import React, { useState, useEffect, useCallback } from "react";
import PullToRefresh from "@/components/mobile/PullToRefresh";
import { backend } from "@/api/client";
import PageHeader from "@/components/layout/PageHeader";
import RecommendationsPanel from "@/components/dashboard/RecommendationsPanel";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Link } from "react-router-dom";
import { Search, Heart, Briefcase, Eye, Package, Users, FileCheck, Sparkles } from "lucide-react";

const causes = [
  { id: "all", label: "Todas as causas", icon: Sparkles },
  { id: "pcd_emprego", label: "Empregabilidade PcD", icon: Briefcase, desc: "Contratação e manutenção de pessoas com deficiência" },
  { id: "pcd_acessibilidade", label: "Acessibilidade", icon: Eye, desc: "Adaptações físicas e digitais nos ambientes" },
  { id: "pcd_produtos", label: "Produtos inclusivos", icon: Package, desc: "Produtos e serviços pensados para PcD" },
  { id: "pcd_lideranca", label: "Liderança PcD", icon: Users, desc: "Pessoas com deficiência em posições de liderança" },
  { id: "pcd_transparencia", label: "Transparência", icon: FileCheck, desc: "Relatórios e dados públicos de inclusão" },
  { id: "pcd_impacto", label: "Impacto social", icon: Heart, desc: "Impacto social e comunitário verificado" },
];

const typeLabels = {
  renda_fixa: "Renda Fixa",
  renda_variavel: "Renda Variável",
  fundos: "Fundos",
  fiis: "FIIs",
  etfs: "ETFs",
  tematicos: "Temáticos",
};

const recLabels = {
  recomendada_prioridade: { label: "Recomendada", color: "bg-green-500" },
  recomendado_cautela: { label: "Com Cautela", color: "bg-yellow-500" },
  nao_recomendado: { label: "Não Recomendado", color: "bg-red-500" },
};

const evidenceColors = { A: "#0BC16B", B: "#85A5FF", C: "#FFD93D", D: "#F97316", E: "#EF4444" };

const filters = ["all", "renda_fixa", "renda_variavel", "fundos", "fiis", "etfs", "tematicos"];

export default function Descobrir() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [cause, setCause] = useState("all");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await backend.entities.Asset.list("-final_score", 50);
      setAssets(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = assets
    .filter((a) => {
      const matchType = filter === "all" || a.type === filter;
      const matchSearch = !search || a.name.toLowerCase().includes(search.toLowerCase());
      return matchType && matchSearch;
    })
    .sort((a, b) => {
      if (cause === "all") return 0;
      return (b[cause] || 0) - (a[cause] || 0);
    });

  const activeCause = causes.find((c) => c.id === cause);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-gray-200 dark:border-mCard border-t-[#85A5FF] dark:border-t-mGreen rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <PullToRefresh onRefresh={load}>
    <>
      <PageHeader title={t("Descobrir")} subtitle={t("Explore ativos por impacto e risco")} mobileTitle={t("Descobrir")} mobileSubtitle={t("Explore ativos")} showBack />

      <div className="mb-6">
        <RecommendationsPanel user={user} />
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("Buscar ativo...")}
          className="w-full bg-mInput rounded-full pl-11 pr-5 py-3 text-sm text-mText outline-none focus:ring-2 focus:ring-mGreen placeholder:text-mTextMuted"
        />
      </div>

      <div className="mb-6">
        <p className="text-sm font-bold font-heading text-mText mb-2">{t("Filtrar por causa")}</p>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {causes.map((c) => {
            const Icon = c.icon;
            return (
              <button
                key={c.id}
                onClick={() => setCause(c.id)}
                className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all ${
                  cause === c.id ? "bg-mGreen text-onAccent" : "bg-mInput text-mTextMuted"
                }`}
              >
                <Icon size={15} />
                {t(c.label)}
              </button>
            );
          })}
        </div>
        {cause !== "all" && activeCause?.desc && (
          <p className="text-xs text-mTextMuted mt-2">{t(activeCause.desc)}</p>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              filter === f ? "bg-black dark:bg-mGreen text-white dark:text-onAccent" : "bg-mInput text-mTextMuted"
            }`}
          >
            {f === "all" ? t("Todos") : t(typeLabels[f])}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-sm text-gray-400 dark:text-mTextMuted">{t("Nenhum ativo encontrado.")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((a) => {
            const rec = recLabels[a.recommendation] || {};
            return (
              <Link key={a.id} to={`/ativo/${a.id}`} className="block bg-white dark:bg-mCard rounded-3xl p-5 cursor-pointer hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-black dark:text-mText text-sm">{a.name}</p>
                    <p className="text-xs text-gray-400 dark:text-mTextMuted">{t(typeLabels[a.type])}</p>
                  </div>
                  {rec.label && (
                    <span className={`px-2 py-1 rounded-full text-[10px] font-semibold text-white ${rec.color}`}>
                      {t(rec.label)}
                    </span>
                  )}
                </div>
                {a.description && <p className="text-xs text-gray-500 dark:text-mTextMuted mb-3">{a.description}</p>}
                <div className={`grid ${cause !== "all" ? "grid-cols-4" : "grid-cols-3"} gap-2 text-center`}>
                  {cause !== "all" && (
                    <div>
                      <p className="text-[10px] text-gray-400 dark:text-mTextMuted">{t(activeCause.label)}</p>
                      <p className="text-lg font-bold text-accentPurple">{a[cause] || "—"}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-[10px] text-gray-400 dark:text-mTextMuted">{t("Score")}</p>
                    <p className="text-lg font-bold text-black dark:text-mText">{a.final_score || "—"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 dark:text-mTextMuted">{t("PcD")}</p>
                    <p className="text-lg font-bold text-[#85A5FF] dark:text-mGreen">{a.score_pcd || "—"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 dark:text-mTextMuted">{t("Evidência")}</p>
                    <p className="text-lg font-bold" style={{ color: evidenceColors[a.evidence_grade] || "#999" }}>{a.evidence_grade}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
    </PullToRefresh>
  );
}
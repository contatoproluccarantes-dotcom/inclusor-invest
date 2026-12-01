import React, { useState, useEffect } from "react";
import { backend } from "@/api/client";
import { AlertTriangle, ShieldAlert, Info } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const typeLabels = {
  renda_fixa: "Renda Fixa",
  renda_variavel: "Ações",
  fundos: "Fundos",
  fiis: "FIIs",
  etfs: "ETFs",
  tematicos: "Temáticos",
};

export default function PlanoRiskAlerts({ portfolio }) {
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

  if (loading || assets.length === 0) return null;

  const variableAssets = assets.filter((a) => ["renda_variavel", "etfs", "fiis"].includes(a.type));
  const highRiskAssets = assets.filter((a) => a.risk_level === "alto");
  const totalAlloc = assets.reduce((sum, a) => sum + (a.allocation || 0), 0) || 1;
  const variablePct = Math.round((variableAssets.reduce((s, a) => s + (a.allocation || 0), 0) / totalAlloc) * 100);

  const generalAlerts = [
    t("Rentabilidade passada não garante rentabilidade futura."),
    t("Se você precisar do dinheiro antes do prazo, a estratégia pode não ser adequada."),
    t("Não há garantia de retorno em nenhum investimento."),
  ];

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6 mb-6">
      <div className="flex items-center gap-2 mb-1">
        <ShieldAlert size={20} className="text-red-500" />
        <h2 className="text-lg font-bold font-heading text-mText">{t("Alertas de risco")}</h2>
      </div>
      <p className="text-xs text-mTextMuted mb-5">
        {t("Entenda os riscos antes de investir. Informação é proteção.")}
      </p>

      {/* Variable income concentration alert */}
      {variableAssets.length > 0 && (
        <div className="rounded-2xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 mb-4">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-red-600 dark:text-red-400 mb-1">
                {t("Renda variável no seu plano")}: {variablePct}%
              </p>
              <p className="text-xs text-red-600 dark:text-red-400 leading-relaxed mb-2">
                {t("Você tem")} {variableAssets.length} {t("ativo(s) de renda variável. Estes produtos não garantem retorno e podem oscilar significativamente. Você pode perder parte do valor investido.")}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {variableAssets.map((a, i) => (
                  <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400">
                    {a.asset_name || a.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* High risk assets */}
      {highRiskAssets.length > 0 && (
        <div className="rounded-2xl bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4 mb-4">
          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-yellow-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-yellow-600 dark:text-yellow-500 mb-1">
                {t("Ativos de alto risco")}
              </p>
              <p className="text-xs text-yellow-600 dark:text-yellow-500 leading-relaxed">
                {t("Estes ativos têm maior potencial de retorno, mas também maior risco de perda. Mantenha-os apenas se o seu horizonte for longo (5+ anos).")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* General risk reminders */}
      <div className="rounded-2xl bg-mInput/30 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Info size={16} className="text-mTextMuted" />
          <p className="text-xs font-bold text-mText uppercase tracking-wide">{t("Lembre-se sempre")}</p>
        </div>
        <ul className="space-y-2">
          {generalAlerts.map((alert, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-mTextMuted">
              <span className="text-red-400 mt-0.5">⚠</span>
              <span className="italic">{alert}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Liquidity warning */}
      <div className="mt-4 flex items-start gap-2 text-xs text-mTextMuted">
        <Info size={14} className="flex-shrink-0 mt-0.5 text-mTextMuted" />
        <p>
          {t("Alguns produtos têm prazo de vencimento ou liquidez limitada. Verifique sempre as condições de resgate antes de investir.")}
        </p>
      </div>
    </div>
  );
}
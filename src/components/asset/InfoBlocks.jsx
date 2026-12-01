import React from "react";
import { MapPin, Calculator, TrendingUp, Building, Shield, DollarSign } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const riskLabels = { baixo: "Baixo risco", medio: "Risco médio", alto: "Alto risco" };

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2">
      <Icon size={14} className="text-mTextMuted mt-0.5 flex-shrink-0" />
      <div>
        <p className="text-[10px] text-mTextMuted">{label}</p>
        <p className="text-xs font-semibold text-mText">{value}</p>
      </div>
    </div>
  );
}

export default function InfoBlocks({ asset, detailedCriteria }) {
  const { t } = useTranslation();
  const criteria = Array.isArray(detailedCriteria) ? detailedCriteria : [];
  return (
    <>
      <div className="bg-white dark:bg-mCard rounded-3xl p-6 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <MapPin size={16} className="text-accentPurple" />
          <h3 className="text-sm font-bold text-mText">{t("Onde investir")}</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {asset.issuer && <InfoItem icon={Building} label={t("Emissor")} value={asset.issuer} />}
          {asset.minimum_investment != null && <InfoItem icon={DollarSign} label={t("Investimento mínimo")} value={`R$ ${asset.minimum_investment}`} />}
          {asset.risk_level && <InfoItem icon={Shield} label={t("Risco")} value={t(riskLabels[asset.risk_level] || asset.risk_level)} />}
          {asset.expected_return && <InfoItem icon={TrendingUp} label={t("Retorno esperado")} value={asset.expected_return} />}
          {asset.estimated_annual_return != null && <InfoItem icon={TrendingUp} label={t("Retorno anual estimado")} value={`${asset.estimated_annual_return}%`} />}
        </div>
      </div>

      {asset.recommendation && (
        <div className="bg-white dark:bg-mCard rounded-3xl p-6 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={16} className="text-accentPurple" />
            <h3 className="text-sm font-bold text-mText">{t("Como isso entra no seu plano")}</h3>
          </div>
          <p className="text-xs text-mTextMuted">
            {asset.recommendation === "recomendada_prioridade" && t("Este ativo é recomendado como prioridade para o seu perfil de investidor.")}
            {asset.recommendation === "recomendado_cautela" && t("Este ativo é recomendado com cautela — considere o prazo e o risco antes de investir.")}
            {asset.recommendation === "nao_recomendado" && t("Este ativo não é recomendado para o seu perfil no momento.")}
          </p>
        </div>
      )}

      <div className="bg-white dark:bg-mCard rounded-3xl p-6 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Calculator size={16} className="text-accentPurple" />
          <h3 className="text-sm font-bold text-mText">{t("Como calculamos")}</h3>
        </div>
        <div className="space-y-2 text-xs text-mTextMuted">
          {asset.methodology_version && (
            <p><strong className="text-mText">{t("Metodologia:")}</strong> {asset.methodology_version}</p>
          )}
          {asset.impact_reference && (
            <p><strong className="text-mText">{t("Fonte:")}</strong> {asset.impact_reference}</p>
          )}
          {asset.last_impact_update && (
            <p><strong className="text-mText">{t("Última atualização:")}</strong> {new Date(asset.last_impact_update).toLocaleDateString('pt-BR')}</p>
          )}
        </div>
        {criteria.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold text-mText">{t("Critérios detalhados")}</p>
            {criteria.map((c, i) => (
              <div key={i} className="p-2 bg-mInput rounded-xl">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-medium text-mText">{c.criterion}</span>
                  <span className="text-xs font-bold text-accentPurple">{c.score}/100</span>
                </div>
                {c.description && <p className="text-xs text-mTextMuted">{c.description}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
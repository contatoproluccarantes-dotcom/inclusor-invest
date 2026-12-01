import React from "react";
import { Lightbulb, Target, Clock, Shield, Layers, TrendingUp, Heart } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const objectiveText = {
  crescimento: {
    busca: "Crescer seu patrimônio ao longo do tempo, assumindo um pouco mais de risco em troca de retornos maiores.",
    base: "Alocamos uma parte maior em renda variável e ativos de crescimento, com uma base de renda fixa para segurança.",
  },
  preservacao: {
    busca: "Preservar o valor do seu dinheiro protegendo-o da inflação, com oscillações menores.",
    base: "Priorizamos renda fixa de qualidade e ativos mais estáveis, com uma pequena parcela de renda variável para crescimento moderado.",
  },
  renda: {
    busca: "Gerar uma renda periódica que complementa seus ganhos mensais.",
    base: "Incluímos ativos que pagam rendimentos regulares, como FIIs e títulos de renda fixa atrelados a juros.",
  },
  diversificacao: {
    busca: "Distribuir seu dinheiro em diferentes tipos de ativos para equilibrar risco e retorno.",
    base: "Combinamos renda fixa, renda variável e fundos para que nenhuma parcela concentre todo o risco.",
  },
};

const timelineText = {
  curto: "Como seu horizonte é curto, priorizamos liquidez e estabilidade — você pode precisar do dinheiro em breve.",
  medio: "Com um horizonte médio, equilibramos segurança e crescimento, permitindo que a carteira se recupere de oscilações naturais do mercado.",
  longo: "Com um horizonte longo, podemos incluir mais renda variável, que tende a performar melhor em períodos estendidos apesar de oscilar no curto prazo.",
};

const riskText = {
  baixo: "Seu perfil é conservador: a carteira prioriza proteção. Oscilações serão menores, mas o potencial de retorno também é mais moderado.",
  medio: "Seu perfil é moderado: a carteira equilibra renda fixa e variável. Você verá oscilações, mas com potencial de crescimento maior no longo prazo.",
  alto: "Seu perfil é arrojado: a carteira tem mais renda variável. As oscilações serão maiores, assim como o potencial de retorno no longo prazo.",
};

export default function PlanoLogic({ portfolio, profile, isReal }) {
  const { t } = useTranslation();
  const objective = profile?.objective || "crescimento";
  const timeline = profile?.timeline || "longo";
  const risk = portfolio?.risk_level || "medio";
  const assetCount = (portfolio?.assets || []).length;

  const objInfo = objectiveText[objective] || objectiveText.crescimento;
  const hasVariableIncome = (portfolio?.assets || []).some(
    (a) => a.type === "renda_variavel" || a.type === "etfs" || a.type === "fiis"
  );
  const hasFixedIncome = (portfolio?.assets || []).some(
    (a) => a.type === "renda_fixa" || a.type === "fundos"
  );

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6 mb-6">
      <div className="flex items-center gap-2 mb-1">
        <Lightbulb size={20} className="text-accentPurple" />
        <h2 className="text-lg font-bold font-heading text-mText">{t("Por que esta carteira faz sentido para você")}</h2>
      </div>
      <p className="text-xs text-mTextMuted mb-5">
        {t("A lógica do plano explicada de forma simples, com base no seu perfil")}
      </p>

      {/* O que busca */}
      <div className="rounded-2xl bg-gradient-to-br from-accentBlue/10 to-accentPurple/10 p-4 mb-4">
        <div className="flex items-start gap-3">
          <Target size={18} className="text-accentBlue flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold font-heading text-mText mb-1">{t("O que esta carteira busca")}</p>
            <p className="text-xs text-mTextMuted leading-relaxed">{t(objInfo.busca)}</p>
          </div>
        </div>
      </div>

      {/* Em que se baseia */}
      <div className="rounded-2xl bg-mInput/50 p-4 mb-4">
        <div className="flex items-start gap-3">
          <Layers size={18} className="text-accentBlue flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold font-heading text-mText mb-1">{t("Em que se baseia")}</p>
            <p className="text-xs text-mTextMuted leading-relaxed">{t(objInfo.base)}</p>
          </div>
        </div>
      </div>

      {/* Por que os ativos estão juntos */}
      <div className="rounded-2xl bg-mInput/50 p-4 mb-4">
        <div className="flex items-start gap-3">
          <TrendingUp size={18} className="text-accentBlue flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold font-heading text-mText mb-1">{t("Por que esses ativos estão juntos")}</p>
            <p className="text-xs text-mTextMuted leading-relaxed">
              {hasFixedIncome && hasVariableIncome
                ? t("A renda fixa funciona como base de segurança — é a parte que não oscila tanto e protege seu dinheiro da inflação. A renda variável busca crescimento: oscila mais, mas tem potencial de retorno maior no longo prazo. Juntas, uma protege e a outra faz o patrimônio crescer.")
                : hasFixedIncome
                ? t("Como seu perfil é mais conservador, todos os ativos são de renda fixa. Isso significa menos oscilação e mais previsibilidade, ideal para quem está começando ou prefere segurança.")
                : t("Esta carteira combina diferentes tipos de ativos para equilibrar risco e oportunidade de retorno, sempre alinhada ao seu perfil.")}
            </p>
          </div>
        </div>
      </div>

      {/* Como cada peça contribui */}
      <div className="rounded-2xl bg-mInput/50 p-4 mb-4">
        <div className="flex items-start gap-3">
          <Heart size={18} className="text-accentPurple flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold font-heading text-mText mb-1">{t("Como cada peça contribui")}</p>
            <ul className="space-y-2 mt-2">
              {hasFixedIncome && (
                <li className="text-xs text-mTextMuted flex items-start gap-2">
                  <span className="text-accentBlue mt-0.5">•</span>
                  {t("Renda fixa: base de segurança e proteção contra inflação")}
                </li>
              )}
              {hasVariableIncome && (
                <li className="text-xs text-mTextMuted flex items-start gap-2">
                  <span className="text-accentPurple mt-0.5">•</span>
                  {t("Renda variável: motor de crescimento de longo prazo")}
                </li>
              )}
              <li className="text-xs text-mTextMuted flex items-start gap-2">
                <span className="text-green-500 mt-0.5">•</span>
                {t("Ativos inclusivos: cada peça também gera impacto social em PcD")}
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Por que faz sentido para o perfil */}
      <div className="space-y-3">
        <div className="rounded-2xl bg-mInput/30 p-4">
          <div className="flex items-start gap-3">
            <Clock size={16} className="text-mTextMuted flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] font-bold text-mTextMuted uppercase tracking-wide mb-1">{t("Seu horizonte de tempo")}</p>
              <p className="text-xs text-mText leading-relaxed">{t(timelineText[timeline] || timelineText.longo)}</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-mInput/30 p-4">
          <div className="flex items-start gap-3">
            <Shield size={16} className="text-mTextMuted flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] font-bold text-mTextMuted uppercase tracking-wide mb-1">{t("Seu perfil de risco")}</p>
              <p className="text-xs text-mText leading-relaxed">{t(riskText[risk] || riskText.medio)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-4 rounded-2xl bg-yellow-50 dark:bg-yellow-900/15 p-3">
        <p className="text-[11px] text-yellow-700 dark:text-yellow-400 leading-relaxed text-center">
          {t("Esta explicação é educativa e não constitui promessa de retorno. Investir envolve risco e resultados podem variar.")}
        </p>
      </div>
    </div>
  );
}
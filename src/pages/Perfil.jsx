import React, { useState, useEffect } from "react";
import { backend } from "@/api/client";
import PageHeader from "@/components/layout/PageHeader";
import ProfilePhotoUpload from "@/components/perfil/ProfilePhotoUpload";
import { Check, Target, Clock, Shield, Droplet, Wallet, Heart, BookOpen, MessageSquare, MessageCircle, RefreshCw, Trash2, AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { usePreviewMode } from "@/lib/previewContext";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const fields = [
  { key: "motivation", label: "O que te trouxe até aqui", icon: Heart, placeholder: "Ex: Quero que meu dinheiro tenha propósito além do retorno" },
  { key: "causes", label: "Causas que importam (separe por vírgula)", icon: Heart, placeholder: "Ex: Pessoas com deficiência, Educação, Sustentabilidade" },
  { key: "family_pcd_context", label: "Contexto familiar PcD / cuidado especial", icon: Shield, placeholder: "Ex: Tenho um filho com autismo" },
  { key: "protection_goal", label: "O que quer proteger", icon: Shield, placeholder: "Ex: Futuro financeiro da família e autonomia" },
  { key: "sustainability_interest", label: "Interesse em sustentabilidade", icon: Droplet, placeholder: "Ex: Alto, quero ativos alinhados a ODS ambientais" },
  { key: "ods_priorities", label: "ODS prioritários (separe por vírgula)", icon: Target, placeholder: "Ex: 8, 10, 4" },
  { key: "impact_vs_return", label: "Impacto vs. retorno", icon: Target, placeholder: "Ex: Aceito um pouco menos de retorno por maior impacto" },
  { key: "objective", label: "Objetivo financeiro", icon: Target, placeholder: "Ex: Crescer meu patrimônio investindo em empresas inclusivas" },
  { key: "timeline", label: "Prazo", icon: Clock, placeholder: "Ex: Longo prazo, pensando na aposentadoria" },
  { key: "risk_tolerance", label: "Perfil de risco", icon: Shield, placeholder: "Ex: Moderado, aceito algumas variações" },
  { key: "liquidity_need", label: "Necessidade de liquidez", icon: Droplet, placeholder: "Ex: Média, posso deixar parado por alguns meses" },
  { key: "liquidity_timeline", label: "Prazo de liquidez necessária", icon: Clock, placeholder: "Ex: Posso deixar 6 meses ou mais" },
  { key: "contribution_capacity", label: "Capacidade de aporte", icon: Wallet, placeholder: "Ex: R$ 500 por mês" },
  { key: "income_type", label: "Tipo de renda", icon: Wallet, placeholder: "Ex: CLT, autônomo, mista" },
  { key: "has_dependents", label: "Tem dependentes financeiros?", icon: Shield, placeholder: "Ex: Sim, dois filhos" },
  { key: "special_care_expenses", label: "Gastos recorrentes com saúde/cuidado/terapia?", icon: Heart, placeholder: "Ex: Sim, terapia mensal" },
  { key: "emergency_reserve_months", label: "Reserva de emergência (meses)", icon: Wallet, placeholder: "Ex: 6 meses" },
  { key: "portfolio_goal", label: "Objetivo da carteira", icon: Target, placeholder: "Ex: Crescimento, renda, proteção ou legado" },
  { key: "cause_vs_sustainability", label: "PcD vs. sustentabilidade", icon: Heart, placeholder: "Ex: Quero equilibrar os dois" },
  { key: "liquidity_vs_cause", label: "Liquidez vs. aderência à causa", icon: Droplet, placeholder: "Ex: Aceito menor liquidez por maior aderência" },
  { key: "conservative_vs_mixed", label: "Conservador vs. misto", icon: Shield, placeholder: "Ex: Aceito carteira mista" },
  { key: "recommendation_view", label: "Como ver recomendações", icon: MessageSquare, placeholder: "Ex: Por causa, por ODS, por risco ou por impacto" },
  { key: "pcd_priority", label: "Prioridade de inclusão PcD", icon: Heart, placeholder: "Ex: Alta, quero impacto real" },
  { key: "knowledge_level", label: "Nível de conhecimento", icon: BookOpen, placeholder: "Ex: Iniciante, quero aprender" },
  { key: "response_style", label: "Estilo de resposta preferido", icon: MessageSquare, placeholder: "Ex: Respostas detalhadas com explicações" },
];

export default function Perfil() {
  const { user } = useAuth();
  const { previewMode } = usePreviewMode();
  const { t } = useTranslation();
  const isAdmin = user?.role === "admin";
  const [profile, setProfile] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const fetchAll = isAdmin && previewMode === "established";
        const query = fetchAll ? {} : { created_by_id: user.id };
        const data = await backend.entities.InvestorProfile.filter(query);
        if (data.length > 0) {
          setProfile(data[0]);
          setForm(data[0]);
        } else {
          setProfile(null);
          setForm({});
        }
        const portfolios = await backend.entities.Portfolio.filter(fetchAll ? { status: "active" } : { ...query, status: "active" });
        if (portfolios.length > 0) setPortfolio(portfolios[0]);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user.id, previewMode, isAdmin]);

  const regeneratePortfolio = async (profileData) => {
    setRegenerating(true);
    try {
      const assets = await backend.entities.Asset.list();
      const portfolioData = await backend.integrations.Core.InvokeLLM({
        prompt: `Você é o motor de recomendação do Inclusor Invest. Sua tarefa é fazer o matching entre o perfil completo do investidor (eixo financeiro + eixo de valores/impacto) e os ativos disponíveis na base, criando um plano de investimento completo e personalizado.

PERFIL DO INVESTIDOR (dois eixos):
${JSON.stringify(profileData)}

ATIVOS DISPONÍVEIS:
${JSON.stringify(assets.map(a => ({ id: a.id, name: a.name, type: a.type, score_pcd: a.score_pcd, pcd_emprego: a.pcd_emprego, pcd_acessibilidade: a.pcd_acessibilidade, pcd_lideranca: a.pcd_lideranca, pcd_produtos: a.pcd_produtos, pcd_transparencia: a.pcd_transparencia, pcd_impacto: a.pcd_impacto, risk_level: a.risk_level, estimated_annual_return: a.estimated_annual_return, classification: a.classification, evidence_grade: a.evidence_grade, final_score: a.final_score, simple_description: a.simple_description, minimum_investment: a.minimum_investment })))}

METODOLOGIA DE MATCHING — correlacione TODAS as respostas do usuário com os ativos:
1. SUITABILITY: risk_tolerance, timeline, liquidity_need, liquidity_timeline, income_type, contribution_capacity, portfolio_goal
2. VALORES E CAUSAS: causes, pcd_priority, sustainability_interest, ods_priorities, cause_vs_sustainability, impact_vs_return
3. CONTEXTO FAMILIAR: family_pcd_context, protection_goal, has_dependents, special_care_expenses
4. IMPACTO PcD: score_pcd e sub-eixos (pcd_emprego, pcd_acessibilidade, pcd_lideranca, pcd_produtos, pcd_transparencia, pcd_impacto)
5. EVIDÊNCIA: evidence_grade (A=melhor, E=pior) e final_score
6. PREFERÊNCIAS: conservative_vs_mixed, liquidity_vs_cause, recommendation_view

FICHA DO SCORE:
Score Final = 40% Suitability Financeira + 35% Inclusão PcD + 15% Qualidade da Evidência + 10% Fit de Portfólio (0 a 100)

REGRAS:
- NUNCA recomende apenas pela causa. NUNCA ignore suitability. NUNCA esconda risco.
- Penalize fortemente evidência fraca (D ou E).
- Despriorize ativos com inclusionwashing (classification vermelha ou evidence_grade E).
- Priorize ativos com classification verde e evidence_grade A ou B que se alinhem às causas e ODS do usuário.
- A soma das alocações deve ser 100%.
- Cada justificativa deve explicar POR QUE o ativo foi recomendado conectando perfil financeiro + valores + impacto PcD.

Retorne também um score PcD (0-100), score total (0-100), nível de risco e retorno esperado estimado.`,
        response_json_schema: {
          type: "object",
          properties: {
            risk_level: { type: "string" },
            expected_return: { type: "string" },
            pcd_score: { type: "number" },
            total_score: { type: "number" },
            assets: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  asset_id: { type: "string" },
                  asset_name: { type: "string" },
                  allocation: { type: "number" },
                  justification: { type: "string" }
                }
              }
            }
          }
        }
      });

      if (portfolio) {
        await backend.entities.Portfolio.update(portfolio.id, { ...portfolioData, status: "active" });
      } else {
        const created = await backend.entities.Portfolio.create({ ...portfolioData, status: "active", total_invested: 0, current_value: 0 });
        setPortfolio(created);
      }
      await backend.entities.History.create({ type: "carteira", description: "Carteira regenerada a partir do perfil atualizado", reason: "Perfil editado pelo usuário" });
    } catch (e) {
      console.error(e);
    } finally {
      setRegenerating(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const processedForm = { ...form };
      if (typeof processedForm.causes === "string") {
        processedForm.causes = processedForm.causes.split(",").map(s => s.trim()).filter(Boolean);
      }
      if (typeof processedForm.ods_priorities === "string") {
        processedForm.ods_priorities = processedForm.ods_priorities.split(",").map(s => s.trim()).filter(Boolean);
      }
      let savedProfile;
      if (profile) {
        savedProfile = await backend.entities.InvestorProfile.update(profile.id, { ...processedForm, onboarding_complete: true });
        setProfile(savedProfile);
        await backend.entities.History.create({ type: "perfil", description: "Perfil atualizado manualmente", reason: "Usuário editou preferências" });
      } else {
        savedProfile = await backend.entities.InvestorProfile.create({ ...processedForm, onboarding_complete: true });
        setProfile(savedProfile);
        await backend.entities.History.create({ type: "perfil", description: "Perfil criado manualmente", reason: "Usuário definiu preferências" });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      await regeneratePortfolio(savedProfile);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const requestAccountDeletion = async () => {
    setDeleting(true);
    try {
      const profileData = profile || form;
      await backend.integrations.Core.SendEmail({
        to: "suporte@inclusorinvest.com.br",
        subject: "Solicitação de exclusão de conta",
        body: `Usuário ${user?.email || ""} solicitou a exclusão da conta.\n\nDados do perfil:\n${JSON.stringify(profileData, null, 2)}`
      });
      setShowDeleteConfirm(false);
      alert("Solicitação enviada. Sua conta será excluída em até 30 dias, conforme a LGPD. Você receberá um e-mail de confirmação.");
    } catch (e) {
      console.error(e);
      alert("Não foi possível enviar a solicitação agora. Tente novamente ou entre em contato com o suporte.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-gray-200 dark:border-mCard border-t-[#85A5FF] dark:border-t-mGreen rounded-full animate-spin" />
      </div>
    );
  }

  const effectiveProfile = previewMode === "onboarding" ? null : profile;
  const isOnboarded = effectiveProfile?.onboarding_complete === true;

  if (!isOnboarded) {
    return (
      <>
        <PageHeader title={t("Perfil")} subtitle={t("Suas preferências de investimento")} mobileTitle={t("Perfil")} mobileSubtitle={t("Preferências")} showBack />
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="w-20 h-20 rounded-full bg-mPurpleLight dark:bg-mPurple-light flex items-center justify-center mb-5">
            <MessageCircle size={36} className="text-mGreen dark:text-mPurple" />
          </div>
          <h2 className="font-heading font-bold text-xl text-black dark:text-mText mb-2 text-center">{t("Vamos conversar primeiro?")}</h2>
          <p className="text-sm text-mTextMuted text-center max-w-md mb-6 leading-relaxed">
            {t("Para personalizar seu perfil, você precisa primeiro conversar com nossa IA. Ela vai fazer algumas perguntas simples e, a partir das suas respostas, vamos preencher tudo aqui automaticamente. Depois, você pode ajustar o que quiser — e seu plano se atualiza junto.")}
          </p>
          <Link to="/chat">
            <button className="px-6 py-3 rounded-full bg-mGreen text-onAccent font-semibold text-sm hover:scale-105 transition-transform">
              {t("Iniciar conversa")}
            </button>
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title={t("Perfil")} subtitle={t("Suas preferências de investimento")} mobileTitle={t("Perfil")} mobileSubtitle={t("Preferências")} showBack />

      <div className="bg-white dark:bg-mCard rounded-3xl p-6 mb-4 shadow-lg">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <ProfilePhotoUpload
            photoUrl={form.photo_url}
            onPhotoChange={(url) => setForm({ ...form, photo_url: url })}
          />
          <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-mTextMuted mb-1 block">{t("Nome")}</label>
              <input
                type="text"
                value={form.first_name || ""}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                placeholder={t("Seu nome")}
                className="w-full bg-mInput rounded-xl px-4 py-2.5 text-sm text-mText outline-none focus:ring-2 focus:ring-mGreen placeholder:text-mTextMuted"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-mTextMuted mb-1 block">{t("Sobrenome")}</label>
              <input
                type="text"
                value={form.last_name || ""}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                placeholder={t("Sobrenome")}
                className="w-full bg-mInput rounded-xl px-4 py-2.5 text-sm text-mText outline-none focus:ring-2 focus:ring-mGreen placeholder:text-mTextMuted"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-mTextMuted mb-1 block">{t("Idade")}</label>
              <input
                type="number"
                value={form.age ?? ""}
                onChange={(e) => setForm({ ...form, age: e.target.value ? parseInt(e.target.value) : null })}
                placeholder="Ex: 32"
                className="w-full bg-mInput rounded-xl px-4 py-2.5 text-sm text-mText outline-none focus:ring-2 focus:ring-mGreen placeholder:text-mTextMuted"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-mCard rounded-3xl p-6 space-y-5 shadow-lg">
        <div>
          <h2 className="font-heading font-bold text-lg text-black dark:text-mText">{t("Suas preferências de investimento")}</h2>
          <p className="text-sm text-mTextMuted mt-1">{t("Tudo aqui está conectado à IA. Ao salvar, seu plano e projeções se atualizam automaticamente.")}</p>
        </div>
        {fields.map(({ key, label, icon: Icon, placeholder }) => (
          <div key={key}>
            <label className="flex items-center gap-2 text-sm font-semibold text-black dark:text-mText mb-2">
              <Icon size={16} className="text-mGreen" />
              {t(label)}
            </label>
            <textarea
              value={form[key] || ""}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              placeholder={placeholder}
              rows={2}
              className="w-full bg-mInput rounded-xl px-4 py-3 text-sm text-mText outline-none focus:ring-2 focus:ring-mGreen placeholder:text-mTextMuted resize-none"
            />
          </div>
        ))}

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button
            onClick={handleSave}
            disabled={saving || regenerating}
            className="px-6 py-3 rounded-full bg-black dark:bg-mGreen text-white dark:text-onAccent font-semibold text-sm hover:scale-105 transition-transform disabled:opacity-40 disabled:hover:scale-100 flex items-center gap-2"
          >
            {saving ? t("Salvando...") : saved ? <><Check size={18} /> {t("Salvo!")}</> : t("Salvar e atualizar plano")}
          </button>
          {regenerating && (
            <div className="flex items-center gap-2 text-sm text-mTextMuted">
              <RefreshCw size={16} className="animate-spin" />
              {t("A IA está recriando seu plano...")}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-mCard rounded-3xl p-6 mt-4 shadow-lg border-t-4 border-red-400">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={20} className="text-red-500" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-base text-black dark:text-mText">{t("Excluir conta")}</h2>
            <p className="text-xs text-mTextMuted mt-1 leading-relaxed">
              {t("Você pode solicitar a exclusão permanente da sua conta e dados. Atendemos a LGPD e os regulamentos das lojas de aplicativos. A exclusão é processada em até 30 dias.")}
            </p>
          </div>
        </div>
        {!showDeleteConfirm ? (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-red-400 text-red-500 font-semibold text-sm hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center justify-center gap-2"
          >
            <Trash2 size={16} />
            {t("Solicitar exclusão da conta")}
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-black dark:text-mText font-medium">
              {t("Tem certeza? Esta ação não pode ser desfeita. Todos os seus dados (perfil, carteira, histórico) serão permanentemente removidos.")}
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={requestAccountDeletion}
                disabled={deleting}
                className="px-5 py-2.5 rounded-full bg-red-500 text-white font-semibold text-sm hover:bg-red-600 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
              >
                {deleting ? t("Enviando...") : <><Trash2 size={16} /> {t("Sim, excluir minha conta")}</>}
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-5 py-2.5 rounded-full bg-mInput text-mTextMuted font-semibold text-sm hover:bg-mInput/80 transition-colors"
              >
                {t("Cancelar")}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
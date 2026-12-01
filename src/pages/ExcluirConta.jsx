import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, AlertTriangle, Shield, ShieldCheck, Loader2 } from "lucide-react";
import { backend } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import PageHeader from "@/components/layout/PageHeader";

export default function ExcluirConta() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const [step, setStep] = useState(1);
  const [reason, setReason] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const CONFIRM_PHRASE = "EXCLUIR MINHA CONTA";

  const handleSubmit = async () => {
    if (confirmText.trim().toUpperCase() !== CONFIRM_PHRASE) {
      setError(t("Digite a frase de confirmação exatamente como mostrada."));
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const profileData = await backend.entities.InvestorProfile.filter({ created_by_id: user.id }).catch(() => []);
      const portfolioData = await backend.entities.Portfolio.filter({ created_by_id: user.id }).catch(() => []);
      const historyData = await backend.entities.History.filter({ created_by_id: user.id }).catch(() => []);
      const chatData = await backend.entities.ChatMessage.filter({}).catch(() => []);

      const payload = {
        user_id: user.id,
        email: user.email,
        reason,
        requested_at: new Date().toISOString(),
        profile: profileData[0] || null,
        portfolios: portfolioData,
        history_count: historyData.length,
        chat_count: chatData.length,
      };

      await backend.integrations.Core.SendEmail({
        to: "suporte@inclusorinvest.com.br",
        subject: `[LGPD] Solicitação de exclusão de conta — ${user.email}`,
        body: `Solicitação de exclusão de conta recebida.\n\nUsuário: ${user.email}\nID: ${user.id}\nMotivo: ${reason || "Não informado"}\nData: ${payload.requested_at}\n\n---\nDetalhes completos:\n${JSON.stringify(payload, null, 2)}\n\nConforme LGPD (Lei 13.709/2018), a exclusão deve ser processada em até 30 dias.`,
      });

      await backend.entities.History.create({
        type: "perfil",
        description: "Solicitação de exclusão de conta registrada (LGPD)",
        reason: reason || "Solicitado pelo usuário",
      }).catch(() => {});

      setDone(true);
      setStep(3);
    } catch (e) {
      console.error(e);
      setError(t("Não foi possível enviar a solicitação agora. Tente novamente ou entre em contato com o suporte."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinish = async () => {
    try {
      await logout();
    } catch (e) {
      console.error(e);
    }
    window.location.href = "/login";
  };

  return (
    <>
      <PageHeader
        title={t("Excluir conta")}
        subtitle={t("Solicite a exclusão dos seus dados")}
        mobileTitle={t("Excluir conta")}
        mobileSubtitle={t("LGPD")}
        showBack
      />

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2 mb-6">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`h-1.5 rounded-full transition-all ${step >= s ? "w-8 bg-red-500" : "w-4 bg-mBorder"}`}
          />
        ))}
      </div>

      {/* STEP 1 — Information */}
      {step === 1 && (
        <div className="bg-white dark:bg-mCard rounded-3xl p-6 shadow-lg max-w-2xl mx-auto">
          <div className="flex items-start gap-4 mb-5">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
              <AlertTriangle size={24} className="text-red-500" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-lg text-black dark:text-mText mb-1">
                {t("Antes de excluir sua conta")}
              </h2>
              <p className="text-sm text-mTextMuted leading-relaxed">
                {t("A exclusão da conta é permanente e irreversível. Todos os dados abaixo serão removidos:")}
              </p>
            </div>
          </div>

          <ul className="space-y-2.5 mb-6">
            {[
              t("Perfil de investidor e respostas do chat"),
              t("Carteira e plano de investimento"),
              t("Histórico de alterações"),
              t("Conquistas e progresso"),
              t("Mensagens da conversa com a IA"),
            ].map((item, i) => (
              <li key={i} className="flex items-center gap-3 text-sm text-black dark:text-mText">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>

          <div className="bg-mInput rounded-2xl p-4 mb-6 flex items-start gap-3">
            <Shield size={18} className="text-mGreen flex-shrink-0 mt-0.5" />
            <p className="text-xs text-mTextMuted leading-relaxed">
              {t("Conforme a LGPD (Lei 13.709/2018), sua solicitação será processada em até 30 dias. Você receberá um e-mail de confirmação. Durante esse período, você pode continuar usando a plataforma normalmente.")}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={() => setStep(2)}
              className="flex-1 px-5 py-3 rounded-full bg-red-500 text-white font-semibold text-sm hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
            >
              {t("Continuar")}
            </button>
            <button
              onClick={() => navigate(-1)}
              className="flex-1 px-5 py-3 rounded-full bg-mInput text-mTextMuted font-semibold text-sm hover:bg-mInput/80 transition-colors"
            >
              {t("Cancelar")}
            </button>
          </div>
        </div>
      )}

      {/* STEP 2 — Confirm */}
      {step === 2 && (
        <div className="bg-white dark:bg-mCard rounded-3xl p-6 shadow-lg max-w-2xl mx-auto">
          <h2 className="font-heading font-bold text-lg text-black dark:text-mText mb-4">
            {t("Confirme a exclusão")}
          </h2>

          <div className="mb-5">
            <label className="block text-sm font-semibold text-black dark:text-mText mb-2">
              {t("Motivo da exclusão (opcional)")}
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t("Conte-nos o motivo para excluirmos sua conta. Isso nos ajuda a melhorar.")}
              rows={3}
              className="w-full bg-mInput rounded-xl px-4 py-3 text-sm text-mText outline-none focus:ring-2 focus:ring-red-400 placeholder:text-mTextMuted resize-none"
            />
          </div>

          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 mb-5">
            <p className="text-sm text-black dark:text-mText mb-3 font-medium">
              {t("Para confirmar, digite exatamente a frase abaixo:")}
            </p>
            <p className="font-mono text-sm font-bold text-red-600 dark:text-red-400 mb-3 text-center select-all">
              {CONFIRM_PHRASE}
            </p>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={t("Digite a frase de confirmação")}
              className="w-full bg-white dark:bg-mCard rounded-xl px-4 py-3 text-sm text-mText outline-none focus:ring-2 focus:ring-red-400 placeholder:text-mTextMuted font-mono"
            />
          </div>

          {error && (
            <p className="text-sm text-red-500 mb-4">{error}</p>
          )}

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={handleSubmit}
              disabled={submitting || confirmText.trim().toUpperCase() !== CONFIRM_PHRASE}
              className="flex-1 px-5 py-3 rounded-full bg-red-500 text-white font-semibold text-sm hover:bg-red-600 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <><Loader2 size={16} className="animate-spin" /> {t("Enviando...")}</>
              ) : (
                <><Trash2 size={16} /> {t("Confirmar exclusão")}</>
              )}
            </button>
            <button
              onClick={() => setStep(1)}
              className="flex-1 px-5 py-3 rounded-full bg-mInput text-mTextMuted font-semibold text-sm hover:bg-mInput/80 transition-colors"
            >
              {t("Voltar")}
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 — Done */}
      {step === 3 && done && (
        <div className="bg-white dark:bg-mCard rounded-3xl p-8 shadow-lg max-w-2xl mx-auto text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-5">
            <ShieldCheck size={32} className="text-green-500" />
          </div>
          <h2 className="font-heading font-bold text-xl text-black dark:text-mText mb-3">
            {t("Solicitação registrada")}
          </h2>
          <p className="text-sm text-mTextMuted leading-relaxed mb-6 max-w-md mx-auto">
            {t("Recebemos sua solicitação de exclusão de conta. Conforme a LGPD, seus dados serão totalmente removidos em até 30 dias. Você receberá um e-mail de confirmação em")} <span className="font-medium text-black dark:text-mText">{user?.email}</span>.
          </p>

          <div className="bg-mInput rounded-2xl p-4 mb-6 text-left">
            <p className="text-xs text-mTextMuted mb-1">{t("Protocolo")}</p>
            <p className="font-mono text-sm font-bold text-black dark:text-mText break-all">
              LGPD-{Date.now().toString(36).toUpperCase()}
            </p>
          </div>

          <button
            onClick={handleFinish}
            className="px-8 py-3 rounded-full bg-black dark:bg-mGreen text-white dark:text-onAccent font-semibold text-sm hover:scale-105 transition-transform"
          >
            {t("Sair da conta")}
          </button>
        </div>
      )}
    </>
  );
}
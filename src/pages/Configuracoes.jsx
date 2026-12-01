import React, { useState, useEffect } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { useSearchParams } from "react-router-dom";
import { Palette, BookOpen, Shield, Info, Moon, Sun, Bell, Globe, LayoutTemplate, Check } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import WelcomeEditor from "@/components/admin/WelcomeEditor";

const tabs = [
  { id: "configuracoes", label: "Geral", icon: Palette },
  { id: "welcome", label: "Welcome", icon: LayoutTemplate },
  { id: "metodologia", label: "Metodologia", icon: BookOpen },
  { id: "privacidade", label: "Privacidade", icon: Shield },
  { id: "sobre", label: "Sobre", icon: Info },
];

export default function Configuracoes() {
  const { t, lang, setLang } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "configuracoes");
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab && tabs.find((tt) => tt.id === tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  };

  return (
    <>
      <PageHeader title={t("Configurações")} subtitle={t("Preferências e informações")} mobileTitle={t("Configurações")} mobileSubtitle={t("Preferências")} showBack />

      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setSearchParams(tab.id === "configuracoes" ? {} : { tab: tab.id });
            }}
            className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              activeTab === tab.id ? "bg-mGreen text-onAccent" : "bg-mInput text-mTextMuted"
            }`}
          >
            <tab.icon size={14} />
            {t(tab.label)}
          </button>
        ))}
      </div>

      {activeTab === "configuracoes" && (
        <div className="bg-white dark:bg-mCard rounded-3xl p-6 space-y-4 shadow-lg">
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-mInput flex items-center justify-center">
                {dark ? <Moon size={18} className="text-mText" /> : <Sun size={18} className="text-mGreen" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-black dark:text-mText">{t("Tema")}</p>
                <p className="text-xs text-mTextMuted">{dark ? t("Modo escuro") : t("Modo claro")}</p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className={`relative w-12 h-7 rounded-full transition-colors ${dark ? "bg-mGreen" : "bg-mBorder"}`}
            >
              <div className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all ${dark ? "left-6" : "left-1"}`} />
            </button>
          </div>

          <div className="h-px bg-mBorder/30" />

          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-mInput flex items-center justify-center">
                <Bell size={18} className="text-mTextMuted" />
              </div>
              <div>
                <p className="text-sm font-semibold text-black dark:text-mText">{t("Notificações")}</p>
                <p className="text-xs text-mTextMuted">{t("Receber alertas e novidades")}</p>
              </div>
            </div>
            <button className="relative w-12 h-7 rounded-full bg-mGreen">
              <div className="absolute top-1 left-6 w-5 h-5 rounded-full bg-white" />
            </button>
          </div>

          <div className="h-px bg-mBorder/30" />

          <div className="py-2">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-mInput flex items-center justify-center">
                <Globe size={18} className="text-mTextMuted" />
              </div>
              <div>
                <p className="text-sm font-semibold text-black dark:text-mText">{t("Idioma")}</p>
                <p className="text-xs text-mTextMuted">{lang === "pt" ? t("Português (Brasil)") : t("English (US)")}</p>
              </div>
            </div>
            <div className="flex gap-2 ml-13 pl-13">
              <button
                onClick={() => setLang("pt")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all ${
                  lang === "pt" ? "bg-mGreen text-onAccent" : "bg-mInput text-mTextMuted"
                }`}
              >
                {lang === "pt" && <Check size={14} />}
                Português (BR)
              </button>
              <button
                onClick={() => setLang("en")}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all ${
                  lang === "en" ? "bg-mGreen text-onAccent" : "bg-mInput text-mTextMuted"
                }`}
              >
                {lang === "en" && <Check size={14} />}
                English (US)
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "welcome" && <WelcomeEditor />}

      {activeTab === "metodologia" && (
        <div className="bg-white dark:bg-mCard rounded-3xl p-6 space-y-4 shadow-lg">
          <h2 className="font-heading font-bold text-lg text-black dark:text-mText">{t("Nossa Metodologia")}</h2>
          <p className="text-sm text-mTextMuted leading-relaxed">
            {t("O Inclusor Invest utiliza uma metodologia proprietária que combina análise financeira tradicional com métricas de inclusão de PcD, criando um score híbrido que avalia tanto o retorno quanto o impacto social.")}
          </p>
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-mInput">
              <p className="text-sm font-semibold text-black dark:text-mText mb-1">{t("Score Final (0-100)")}</p>
              <p className="text-xs text-mTextMuted">{t("40% Suitability + 35% Inclusão PcD + 15% Evidência + 10% Fit de Portfólio")}</p>
            </div>
            <div className="p-4 rounded-2xl bg-mInput">
              <p className="text-sm font-semibold text-black dark:text-mText mb-1">{t("Fatores de Impacto")}</p>
              <p className="text-xs text-mTextMuted">{t("Inclusão, Evidência, Persistência e Alcance — cada um ponderado de 0 a 1.")}</p>
            </div>
            <div className="p-4 rounded-2xl bg-mInput">
              <p className="text-sm font-semibold text-black dark:text-mText mb-1">{t("Classificação")}</p>
              <p className="text-xs text-mTextMuted">{t("Verde (recomendado), Amarela (com cautela), Vermelha (não recomendado).")}</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === "privacidade" && (
        <div className="bg-white dark:bg-mCard rounded-3xl p-6 space-y-4 shadow-lg">
          <h2 className="font-heading font-bold text-lg text-black dark:text-mText">{t("Privacidade e Dados")}</h2>
          <p className="text-sm text-mTextMuted leading-relaxed">
            {t("Levamos sua privacidade a sério. Todos os dados coletados são usados exclusivamente para personalizar sua experiência de investimento e calcular métricas de impacto.")}
          </p>
          <div className="space-y-2">
            <p className="text-sm text-black dark:text-mText">• {t("Seus dados de perfil são criptografados e nunca compartilhados com terceiros.")}</p>
            <p className="text-sm text-black dark:text-mText">• {t("Você pode solicitar a exclusão da sua conta a qualquer momento na aba Perfil.")}</p>
            <p className="text-sm text-black dark:text-mText">• {t("Atendemos à LGPD (Lei Geral de Proteção de Dados).")}</p>
          </div>
        </div>
      )}

      {activeTab === "sobre" && (
        <div className="bg-white dark:bg-mCard rounded-3xl p-6 space-y-4 shadow-lg text-center">
          <div className="w-16 h-16 rounded-2xl bg-mGreen flex items-center justify-center mx-auto mb-2 shadow-lg">
            <span className="text-3xl font-bold text-onAccent font-heading">i</span>
          </div>
          <h2 className="font-heading font-bold text-lg text-black dark:text-mText">{t("Inclusor Invest")}</h2>
          <p className="text-sm text-mTextMuted leading-relaxed">
            {t("Plataforma de investimento inclusivo que democratiza o acesso a carteiras personalizadas e canaliza capital para empresas com práticas verificadas de inclusão PcD.")}
          </p>
          <p className="text-xs text-mTextMuted">{t("Versão 1.0.0")}</p>
        </div>
      )}
    </>
  );
}
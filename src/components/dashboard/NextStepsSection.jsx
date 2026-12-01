import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { backend } from "@/api/client";
import { ArrowRight, Sparkles, Bell, Lightbulb } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export default function NextStepsSection({ profile }) {
  const { t } = useTranslation();
  const [suggestion, setSuggestion] = useState(null);
  const [alert, setAlert] = useState(null);
  const [step, setStep] = useState(null);

  useEffect(() => {
    const load = async () => {
      if (!profile?.currently_invests) {
        setStep({
          title: t("Você ainda não começou."),
          desc: t("Veja como é simples."),
          to: "/descobrir",
          label: t("Começar agora"),
        });
      } else {
        const updated = profile?.updated_date ? new Date(profile.updated_date) : null;
        if (updated && Math.floor((Date.now() - updated.getTime()) / 86400000) > 30) {
          setStep({
            title: t("Atualizar seu perfil"),
            desc: t("Para melhores sugestões. Leva menos de 2 minutos."),
            to: "/chat",
            label: t("Atualizar perfil"),
          });
        } else {
          setStep({
            title: t("Continue conversando com a IA"),
            desc: t("Quanto mais você compartilha, melhores são as sugestões."),
            to: "/chat",
            label: t("Falar com a IA"),
          });
        }
      }

      try {
        const assets = await backend.entities.Asset.filter({ classification: "verde" });
        if (assets.length > 0) {
          const sorted = assets.sort((a, b) => (b.final_score || 0) - (a.final_score || 0));
          setSuggestion({
            title: sorted[0].name,
            desc: sorted[0].simple_description || t("Nova sugestão que combina com seu perfil."),
          });
        }
      } catch (e) {}

      const updated = profile?.updated_date ? new Date(profile.updated_date) : null;
      if (updated && Math.floor((Date.now() - updated.getTime()) / 86400000) > 30) {
        setAlert({
          title: t("Perfil desatualizado"),
          desc: t("Atualizar melhora suas sugestões."),
        });
      } else {
        setAlert({
          title: t("Tudo em dia"),
          desc: t("Seu perfil está atualizado e suas sugestões estão alinhadas."),
        });
      }
    };
    load();
  }, [profile]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {suggestion && (
        <div className="bg-gradient-to-br from-accentBlue/10 to-accentPurple/10 rounded-3xl border border-mBorder p-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={16} className="text-accentPurple" />
            <p className="text-xs font-bold font-heading text-mText uppercase tracking-wide">{t("Sugestão da IA")}</p>
          </div>
          <p className="text-sm font-bold font-heading text-mText mb-1">{suggestion.title}</p>
          <p className="text-xs text-mTextMuted">{suggestion.desc}</p>
        </div>
      )}
      {alert && (
        <div className="bg-mCard rounded-3xl border border-mBorder p-5">
          <div className="flex items-center gap-2 mb-3">
            <Bell size={16} className="text-accentBlue" />
            <p className="text-xs font-bold font-heading text-mText uppercase tracking-wide">{t("Alerta")}</p>
          </div>
          <p className="text-sm font-bold font-heading text-mText mb-1">{alert.title}</p>
          <p className="text-xs text-mTextMuted">{alert.desc}</p>
        </div>
      )}
      {step && (
        <div className="bg-mCard rounded-3xl border border-mBorder p-5">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb size={16} className="text-accentBlue" />
            <p className="text-xs font-bold font-heading text-mText uppercase tracking-wide">{t("Próximo passo")}</p>
          </div>
          <p className="text-sm font-bold font-heading text-mText mb-1">{step.title}</p>
          <p className="text-xs text-mTextMuted mb-3">{step.desc}</p>
          <Link to={step.to} className="inline-flex items-center gap-1 text-sm font-medium text-accentBlue">
            {step.label} <ArrowRight size={14} />
          </Link>
        </div>
      )}
    </div>
  );
}
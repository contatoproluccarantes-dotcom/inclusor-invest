import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { backend } from "@/api/client";
import { ArrowRight, Sparkles } from "lucide-react";

export default function NextStep({ profile }) {
  const [step, setStep] = useState(null);

  useEffect(() => {
    const determine = async () => {
      if (!profile?.currently_invests) {
        setStep({
          title: "Você ainda não começou.",
          desc: "Veja como é simples.",
          to: "/descobrir",
          label: "Começar agora",
        });
        return;
      }
      const updated = profile?.updated_date ? new Date(profile.updated_date) : null;
      if (updated) {
        const days = Math.floor((Date.now() - updated.getTime()) / 86400000);
        if (days > 30) {
          setStep({
            title: "Atualizar seu perfil para melhores sugestões.",
            desc: "Leva menos de 2 minutos.",
            to: "/chat",
            label: "Atualizar perfil",
          });
          return;
        }
      }
      try {
        const assets = await backend.entities.Asset.filter({ classification: "verde" });
        if (assets.length > 0) {
          const sorted = assets.sort((a, b) => (b.final_score || 0) - (a.final_score || 0));
          setStep({
            title: sorted[0].name,
            desc: sorted[0].simple_description || "Nova sugestão que combina com seu perfil.",
            to: "/descobrir",
            label: "Ver sugestão",
          });
          return;
        }
      } catch (e) {}
      setStep({
        title: "Continue conversando com a IA",
        desc: "Quanto mais você compartilha, melhores são as sugestões.",
        to: "/chat",
        label: "Falar com a IA",
      });
    };
    determine();
  }, [profile]);

  if (!step) return null;

  return (
    <div className="bg-gradient-to-br from-accentBlue/10 to-accentPurple/10 rounded-3xl border border-mBorder p-6">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles size={18} className="text-accentPurple" />
        <h2 className="text-sm font-bold font-heading text-mText uppercase tracking-wide">Seu próximo passo</h2>
      </div>
      <p className="text-lg font-bold font-heading text-mText mb-1">{step.title}</p>
      <p className="text-sm text-mTextMuted mb-4">{step.desc}</p>
      <Link to={step.to} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-mGreen text-onAccent text-sm font-semibold hover:scale-105 transition-transform">
        {step.label} <ArrowRight size={16} />
      </Link>
    </div>
  );
}
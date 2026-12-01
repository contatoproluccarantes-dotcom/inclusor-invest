import React from "react";
import { Home, MessageCircle, Wallet, Compass, Heart } from "lucide-react";
import { useTabStack } from "@/lib/tabStackContext";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const items = [
{ icon: Home, label: "Início", key: "home" },
{ icon: Wallet, label: "Meu Plano", key: "carteira" },
{ icon: Compass, label: "Descubra", key: "descobrir" },
{ icon: Heart, label: "Impacto", key: "impacto" },
{ icon: MessageCircle, label: "Chat", key: "chat" }];


export default function MobileNav({ active }) {
  const { handleTabTap } = useTabStack();
  const { t } = useTranslation();
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 px-4 safe-bottom lg:hidden pointer-events-none">
      <div className="max-w-md mx-auto bg-mNav/90 dark:bg-mNav/90 backdrop-blur-xl shadow-[0_4px_24px_rgba(0,0,0,0.12)] border border-mBorder/40 px-2.5 py-2 mb-2 pointer-events-auto rounded-[40px]">
        <div className="flex items-center justify-around">
          {items.map((item) => {
            const isActive = active === item.key;
            return (
              <button
                key={item.key}
                onClick={() => handleTabTap(item.key)}
                className="flex flex-col items-center gap-0.5 py-1 px-1.5 rounded-2xl transition-all active:scale-90">
                
                <div className={`p-[5px] rounded-xl transition-all ${isActive ? "bg-mGreen shadow-sm" : ""}`}>
                  <item.icon
                    size={19}
                    strokeWidth={isActive ? 2.5 : 2}
                    className={isActive ? "text-onAccent" : "text-mTextMuted"} />
                  
                </div>
                <span className={`text-[8.5px] font-semibold tracking-tight ${isActive ? "text-mGreen" : "text-mTextMuted"}`}>
                  {t(item.label)}
                </span>
              </button>);

          })}
        </div>
      </div>
    </div>);

}
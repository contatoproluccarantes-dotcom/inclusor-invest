import React from "react";
import { Search, Bell, MessageCircle, Menu } from "lucide-react";
import { Link } from "react-router-dom";
import ThemeToggle from "@/components/mobile/ThemeToggle";
import MobileSidebarDrawer from "@/components/mobile/MobileSidebarDrawer";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export default function DashboardHeader({ user, portfolio }) {
  const { t } = useTranslation();
  const initial = (user?.full_name?.[0] || "U").toUpperCase();
  const pcdScore = portfolio?.pcd_score ?? 0;
  const statusLabel = pcdScore >= 70 ? t("Carteira com alto impacto") : pcdScore >= 40 ? t("Carteira em crescimento") : t("Começando sua jornada");
  const statusColor = pcdScore >= 70 ? "bg-green-500" : pcdScore >= 40 ? "bg-accentBlue" : "bg-gray-400";

  return (
    <>
      <div className="flex items-center justify-between px-0 pt-2 pb-4 lg:hidden">
        <MobileSidebarDrawer>
          <button className="w-10 h-10 flex items-center justify-start">
            <Menu size={24} className="text-mText" />
          </button>
        </MobileSidebarDrawer>
        <div className="text-center flex-1">
          <h1 className="font-extrabold tracking-tight font-heading text-neutral-950 dark:text-[#d3baf8] text-left text-[33px]">{t("Meu Painel")}</h1>
          <p className="text-sm text-mTextMuted text-left">{t("Seu resumo")}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/chat" className="w-10 h-10 flex items-center justify-center bg-transparent text-mText">
            <MessageCircle size={22} className="text-[hsl(var(--secondary))]" />
          </Link>
          <ThemeToggle />
        </div>
      </div>

      <div className="hidden lg:flex items-center justify-between mb-8">
        <div>
          <h1 className="font-extrabold font-heading text-mText tracking-tight text-4xl">
            {t("Olá")}{user?.full_name ? `, ${user.full_name.split(" ")[0]}` : ""}!
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <div className={`w-2 h-2 rounded-full ${statusColor}`} />
            <p className="text-mTextMuted text-base">{statusLabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-mTextMuted" size={18} />
            <input
              type="text"
              placeholder={t("Buscar...")}
              className="bg-mInput rounded-full pl-11 pr-5 py-2.5 text-sm text-mText outline-none focus:ring-2 focus:ring-mGreen placeholder:text-mTextMuted w-56" />
            
          </div>
          <Link to="/chat" className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-mGreen text-onAccent text-sm font-medium hover:scale-105 transition-transform">
            <MessageCircle size={18} />
            <span className="hidden xl:inline">{t("Falar com a IA")}</span>
          </Link>
          <button className="w-10 h-10 rounded-full bg-mInput flex items-center justify-center hover:opacity-80 transition-opacity">
            <Bell size={18} className="text-mText" />
          </button>
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-onAccent font-bold text-sm" style={{ background: "linear-gradient(135deg, #3B82F6, #8B5CF6)" }}>
            {initial}
          </div>
          <ThemeToggle />
        </div>
      </div>
    </>);

}
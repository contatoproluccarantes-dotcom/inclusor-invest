import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, MessageCircle, Wallet, Compass, BookOpen, User, Clock, Trophy, Settings } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const navItems = [
{ icon: Home, label: "Meu Painel", path: "/" },
{ icon: MessageCircle, label: "Chat", path: "/chat" },
{ icon: Wallet, label: "Meu Plano", path: "/carteira" },
{ icon: Compass, label: "Descobrir", path: "/descobrir" },
{ icon: BookOpen, label: "Como Funciona", path: "/como-funciona" },
{ icon: User, label: "Perfil", path: "/perfil" },
{ icon: Clock, label: "Histórico", path: "/historico" },
{ icon: Trophy, label: "Conquistas", path: "/conquistas" },
{ icon: Settings, label: "Configurações", path: "/configuracoes" }];


export default function Sidebar() {
  const location = useLocation();
  const { t } = useTranslation();
  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen dark:bg-[#191c1e] py-8 px-5 sticky top-0 flex-shrink-0 border border-mBorder bg-[#f7edff] m-3 rounded-[40px]">
      <Link to="/" className="mb-10 px-2 flex items-center gap-2">
        <img src="/brand/invest-logo.png" alt="Inclusor Invest" className="h-9 rounded-md" />
        <span className="font-extrabold dark:text-[#d4478a] [font-family:'Plus_Jakarta_Sans',_ui-sans-serif,_system-ui,_sans-serif] uppercase text-sm text-[#000000]"></span>
      </Link>
      <nav className="flex flex-col gap-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link key={item.path} to={item.path}>
              <button
                className={`w-full flex items-center gap-4 px-4 py-3 font-semibold text-sm transition-all rounded-3xl ${
                active ?
                "bg-black dark:bg-mGreen text-white dark:text-onAccent shadow-md" :
                "text-[#191c1e] dark:text-mTextMuted hover:bg-white/40 dark:hover:bg-white/10"}`
                }>
                
                <item.icon size={20} strokeWidth={2} />
                <span>{t(item.label)}</span>
              </button>
            </Link>);

        })}
      </nav>
    </aside>);

}
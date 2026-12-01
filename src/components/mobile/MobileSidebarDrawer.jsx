import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { User, Settings, Sun, Moon, Clock, HelpCircle, BookOpen, Shield, Info, LogOut, Trophy } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { backend } from "@/api/client";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const navItems = [
  { icon: User, label: "Perfil", path: "/perfil", type: "link" },
  { icon: Settings, label: "Configurações", path: "/configuracoes", type: "link" },
  { icon: Trophy, label: "Conquistas", path: "/conquistas", type: "link" },
  { icon: Clock, label: "Histórico", path: "/historico", type: "link" },
  { icon: HelpCircle, label: "Ajuda", path: "/como-funciona", type: "link" },
  { icon: BookOpen, label: "Metodologia", path: "/configuracoes?tab=metodologia", type: "link" },
  { icon: Shield, label: "Privacidade", path: "/configuracoes?tab=privacidade", type: "link" },
  { icon: Info, label: "Sobre o projeto", path: "/configuracoes?tab=sobre", type: "link" },
];

export default function MobileSidebarDrawer({ children }) {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();

  React.useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, [open]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  };

  const handleLogout = async () => {
    setOpen(false);
    await backend.auth.logout("/login");
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <div onClick={() => setOpen(true)} className="cursor-pointer">
        {children}
      </div>
      <SheetContent side="left" className="w-72 p-0 bg-mNav border-mBorder lg:hidden flex flex-col">
        <div className="px-6 pt-6 pb-4">
          <img src="/brand/invest-logo.png" alt="Inclusor Invest" className="h-8 rounded-md" />
        </div>

        <nav className="flex-1 flex flex-col gap-1 px-3 overflow-y-auto pb-4">
          {navItems.map((item) => {
            const itemPath = item.path.split("?")[0];
            const active = location.pathname === itemPath;
            return (
              <Link key={item.label} to={item.path} onClick={() => setOpen(false)}>
                <button
                  className={`w-full flex items-center gap-3.5 px-4 py-2.5 font-semibold text-[13px] transition-all rounded-2xl ${
                    active
                      ? "bg-[#4c1d95] text-white shadow-md"
                      : "text-[#191c1e] dark:text-mTextMuted hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <item.icon size={18} strokeWidth={2} />
                  <span>{t(item.label)}</span>
                </button>
              </Link>
            );
          })}

          <div className="my-1.5 h-px bg-mBorder/40" />

          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3.5 px-4 py-2.5 font-semibold text-[13px] text-[#191c1e] dark:text-mTextMuted hover:bg-black/5 dark:hover:bg-white/5 transition-all rounded-2xl"
          >
            {dark ? <Sun size={18} strokeWidth={2} /> : <Moon size={18} strokeWidth={2} />}
            <span>{dark ? t("Modo claro") : t("Modo escuro")}</span>
          </button>
        </nav>

        <div className="px-3 pb-6 pt-2 border-t border-mBorder/40">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3.5 px-4 py-2.5 font-semibold text-[13px] text-red-500 hover:bg-red-500/10 transition-all rounded-2xl"
          >
            <LogOut size={18} strokeWidth={2} />
            <span>{t("Sair")}</span>
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
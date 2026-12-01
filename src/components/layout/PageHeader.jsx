import React from "react";
import { useNavigate } from "react-router-dom";
import { Menu, ChevronLeft } from "lucide-react";
import ThemeToggle from "@/components/mobile/ThemeToggle";
import MobileSidebarDrawer from "@/components/mobile/MobileSidebarDrawer";
import { useTranslation } from "@/lib/i18n/LanguageContext";

export default function PageHeader({ title, subtitle, mobileTitle, mobileSubtitle, showBack = false }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  return (
    <>
      <div className="flex items-center justify-between px-0 lg:px-0 pt-2 lg:pt-0 pb-4 lg:pb-0 lg:hidden safe-top-mt">
        {showBack ?
        <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-start">
            <ChevronLeft size={26} className="text-mText" />
          </button> :

        <MobileSidebarDrawer>
          <button className="w-10 h-10 flex items-center justify-start">
            <Menu size={24} className="text-mText" />
          </button>
        </MobileSidebarDrawer>
        }
        <img src="/brand/invest-logo.png" alt="Inclusor Invest" className="h-6 rounded-md" />
        <div className="text-center flex-1">
        </div>
        <div className="w-10 flex justify-end">
          <ThemeToggle />
        </div>
      </div>

      <div className="hidden lg:flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pt-6">
        <div>
          <h1 className="font-extrabold text-black dark:text-mText tracking-tight pt-6 text-[42px]">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-mTextMuted mt-2">{subtitle}</p>
          )}
        </div>
        <ThemeToggle />
      </div>
    </>);
}
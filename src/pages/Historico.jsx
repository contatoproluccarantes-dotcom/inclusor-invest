import React, { useState, useEffect } from "react";
import { backend } from "@/api/client";
import PageHeader from "@/components/layout/PageHeader";
import PayloadVersionHistory from "@/components/dashboard/PayloadVersionHistory";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { User, Wallet } from "lucide-react";

const typeIcons = { perfil: User, carteira: Wallet };
const typeColors = { perfil: "#85A5FF", carteira: "#f8a0d0" };

export default function Historico() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await backend.entities.History.list("-created_date", 50);
        setEntries(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-gray-200 dark:border-mCard border-t-[#85A5FF] dark:border-t-mGreen rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      <PageHeader title={t("Histórico")} subtitle={t("Mudanças no seu perfil e carteira")} mobileTitle={t("Histórico")} mobileSubtitle={t("Mudanças")} showBack />

      <PayloadVersionHistory user={user} />

      {entries.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-sm text-gray-400 dark:text-mTextMuted">{t("Nenhuma mudança registrada ainda.")}</p>
        </div>
      ) : (
        <div className="relative pl-6">
          <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-mBorder" />
          <div className="flex flex-col gap-6">
            {entries.map((entry) => {
              const Icon = typeIcons[entry.type] || User;
              const color = typeColors[entry.type] || "#85A5FF";
              return (
                <div key={entry.id} className="relative">
                  <div className="absolute -left-[18px] w-4 h-4 rounded-full flex items-center justify-center" style={{ backgroundColor: color }}>
                    <Icon size={10} className="text-white" />
                  </div>
                  <div className="bg-white dark:bg-mCard rounded-2xl p-4 ml-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold uppercase text-gray-400 dark:text-mTextMuted">{entry.type}</span>
                      <span className="text-xs text-gray-400 dark:text-mTextMuted">
                        {new Date(entry.created_date).toLocaleDateString("pt-BR")}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-black dark:text-mText">{entry.description}</p>
                    {entry.reason && <p className="text-xs text-gray-500 dark:text-mTextMuted mt-1">{entry.reason}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
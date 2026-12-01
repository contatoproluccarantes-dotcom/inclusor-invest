import React, { useState, useEffect } from "react";
import { backend } from "@/api/client";
import { TrendingUp, FileText, User } from "lucide-react";

const typeIcons = { perfil: User, carteira: TrendingUp };

export default function RecentActivity() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await backend.entities.History.list("-created_date", 5);
        setEntries(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="bg-mCard rounded-3xl border border-mBorder p-6">
      <h2 className="text-lg font-bold font-heading text-mText mb-4">Atividade Recente</h2>
      {loading ? (
        <div className="flex justify-center py-6">
          <div className="w-6 h-6 border-3 border-mBorder border-t-accentBlue rounded-full animate-spin" />
        </div>
      ) : entries.length > 0 ? (
        <div className="flex flex-col">
          {entries.map((e, i) => {
            const Icon = typeIcons[e.type] || FileText;
            return (
              <div key={e.id} className={`flex items-center gap-4 py-3 ${i < entries.length - 1 ? "border-b border-mBorder" : ""}`}>
                <div className="w-10 h-10 rounded-full bg-mInput flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-accentBlue" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-mText truncate">{e.description}</p>
                  <p className="text-xs text-mTextMuted">{e.type} • {new Date(e.created_date).toLocaleDateString("pt-BR")}</p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-mTextMuted">Nenhuma atividade recente.</p>
      )}
    </div>
  );
}
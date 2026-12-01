import React, { useState, useEffect } from "react";
import { backend } from "@/api/client";
import { GitBranch, Activity } from "lucide-react";

export default function PayloadVersionHistory({ user }) {
  const [payloads, setPayloads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;

    const load = () => {
      backend.entities.SuperAgentPayload.filter({ user_id: user.id }, "-created_date", 20)
        .then(setPayloads)
        .catch(() => {})
        .finally(() => setLoading(false));
    };

    load();
    const unsubscribe = backend.entities.SuperAgentPayload.subscribe(() => load());
    return unsubscribe;
  }, [user?.id]);

  if (loading) {
    return (
      <div className="bg-white dark:bg-mCard rounded-3xl p-6 shadow-lg flex items-center justify-center py-8">
        <div className="w-6 h-6 border-4 border-mBorder border-t-accentBlue rounded-full animate-spin" />
      </div>
    );
  }

  if (payloads.length === 0) return null;

  return (
    <div className="bg-white dark:bg-mCard rounded-3xl p-6 shadow-lg mt-6">
      <div className="flex items-center gap-2 mb-4">
        <GitBranch size={18} className="text-mGreen" />
        <h3 className="font-heading font-bold text-base text-black dark:text-mText">Versões do superagente</h3>
      </div>

      <div className="space-y-3">
        {payloads.map((p, i) => {
          const diffCount = p.differences ? Object.keys(p.differences).length : 0;
          return (
            <div key={p.id} className="flex items-start gap-3 pb-3 border-b border-mBorder last:border-0 last:pb-0">
              <div className="flex flex-col items-center">
                <div className={`w-3 h-3 rounded-full ${i === 0 ? "bg-green-500" : "bg-mBorder"}`} />
                {i < payloads.length - 1 && <div className="w-0.5 h-8 bg-mBorder mt-1" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-black dark:text-mText">v{p.version}</span>
                  <span className="text-xs text-mTextMuted">{new Date(p.created_date).toLocaleString("pt-BR")}</span>
                </div>
                <p className="text-xs text-mTextMuted">Origem: {p.source} · Modelo: {p.model_version}</p>
                {diffCount > 0 ? (
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 flex items-center gap-1">
                    <Activity size={12} /> {diffCount} mudança(s) detectada(s)
                  </p>
                ) : (
                  <p className="text-xs text-mTextMuted mt-1">Sem mudanças</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
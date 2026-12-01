import React, { useState, useEffect, useRef } from "react";
import { backend } from "@/api/client";
import { Send, CheckCircle2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import PageHeader from "@/components/layout/PageHeader";
import AnalyzingScreen from "@/components/onboarding/AnalyzingScreen";
import { useAuth } from "@/lib/AuthContext";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const suggestions = [
  "Vamos começar",
  "Quero investir com propósito",
  "Tenho alguém com deficiência na família"];


const greeting = `👋 Olá! Bem-vindo(a) ao InclusorInvest.

Sou a sua IA de investimentos com propósito. Aqui, seu dinheiro trabalha para seus objetivos financeiros e para as causas que você valoriza — inclusão de pessoas com deficiência, sustentabilidade, educação, e mais.

Vamos começar entendendo o que é importante para você. Não é um formulário, é uma conversa sobre sua vida real, seus valores e seus planos.

Caso esteja pronto(a), clique em "Vamos começar".
Se preferir, você também pode escrever livremente sobre qualquer outro assunto.`;

export default function Chat() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [initLoading, setInitLoading] = useState(true);
  const [profileComplete, setProfileComplete] = useState(false);
  const [phase, setPhase] = useState("chat");
  const endRef = useRef(null);

  useEffect(() => {
    const init = async () => {
      try {
        const convs = await backend.agents.listConversations({ agent_name: "inclusor_chat" });
        if (convs && convs.length > 0) {
          const fullConv = await backend.agents.getConversation(convs[0].id);
          setConversation(fullConv);
          setMessages(fullConv.messages || []);
        } else {
          const conv = await backend.agents.createConversation({
            agent_name: "inclusor_chat",
            metadata: { name: "Minha entrevista", description: "Entrevista de perfil" }
          });
          setConversation(conv);
          setMessages(conv.messages || []);
        }
        try {
          const profiles = await backend.entities.InvestorProfile.filter({ created_by_id: user.id });
          if (profiles.length > 0 && profiles[0].onboarding_complete) {
            setProfileComplete(true);
          }
        } catch (err) {}
      } catch (e) {
        console.error(e);
      } finally {
        setInitLoading(false);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (!conversation?.id) return;
    const unsub = backend.agents.subscribeToConversation(conversation.id, (data) => {
      const msgs = data.messages || [];
      setMessages(msgs);
      if (msgs.length > 0 && msgs[msgs.length - 1].role === "assistant" && msgs[msgs.length - 1].content) {
        setLoading(false);
      }
    });
    return () => unsub();
  }, [conversation?.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  const sendMessage = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg || !conversation || loading) return;
    setInput("");
    setLoading(true);
    try {
      await backend.agents.addMessage(conversation, { role: "user", content: msg });
    } catch (e) {
      setLoading(false);
    }
  };

  const handleConcluir = async () => {
    setPhase("analyzing");
    const savePromise = (async () => {
      try {
        const profiles = await backend.entities.InvestorProfile.filter({ created_by_id: user.id });
        if (profiles.length > 0) {
          await backend.entities.InvestorProfile.update(profiles[0].id, { onboarding_complete: true });
        } else {
          let data = {};
          try {
            const convText = messages.map(m => `${m.role}: ${m.content}`).join("\n");
            data = await backend.integrations.Core.InvokeLLM({
              prompt: `Extraia o perfil completo do investidor desta conversa em linguagem natural e personalizada, como se fosse o próprio investidor descrevendo suas preferências. A entrevista cobre dois eixos: financeiro e de valores/impacto. Campos: has_emergency_reserve (bool), currently_invests (bool), objective (texto livre), timeline (texto livre), risk_tolerance (texto livre), liquidity_need (texto livre), contribution_capacity (texto livre, ex: "R$ 500 por mês"), pcd_priority (texto livre), knowledge_level (texto livre), response_style (texto livre), motivation (texto livre: o que trouxe o usuário além de investir), causes (array de strings: causas que importam, ex: ["Pessoas com deficiência","Educação","Sustentabilidade"]), family_pcd_context (texto livre: se há PcD/cuidado especial na família), protection_goal (texto livre: o que quer proteger), sustainability_interest (texto livre: nível de interesse em sustentabilidade), ods_priorities (array de strings: números dos ODS, ex: ["8","10"]), impact_vs_return (texto livre: priorizar impacto vs retorno), income_type (texto livre: CLT/autônomo/mista), has_dependents (bool), special_care_expenses (bool: gastos recorrentes com saúde/cuidado/terapia), emergency_reserve_months (texto livre: quantos meses cobre), liquidity_timeline (texto livre: 30 dias/6 meses/mais), portfolio_goal (texto livre: crescimento/renda/proteção/legado), cause_vs_sustainability (texto livre: PcD vs sustentabilidade vs ambos), liquidity_vs_cause (texto livre: aceita menor liquidez por aderência à causa), conservative_vs_mixed (texto livre: conservador vs misto), recommendation_view (texto livre: por causa/ODS/risco/impacto). Escreva em português, de forma natural e personalizada. Omita campos não mencionados.\n\n${convText}`,
              response_json_schema: {
                type: "object",
                properties: {
                  has_emergency_reserve: { type: "boolean" },
                  currently_invests: { type: "boolean" },
                  objective: { type: "string" },
                  timeline: { type: "string" },
                  risk_tolerance: { type: "string" },
                  liquidity_need: { type: "string" },
                  contribution_capacity: { type: "string" },
                  pcd_priority: { type: "string" },
                  knowledge_level: { type: "string" },
                  response_style: { type: "string" },
                  motivation: { type: "string" },
                  causes: { type: "array", items: { type: "string" } },
                  family_pcd_context: { type: "string" },
                  protection_goal: { type: "string" },
                  sustainability_interest: { type: "string" },
                  ods_priorities: { type: "array", items: { type: "string" } },
                  impact_vs_return: { type: "string" },
                  income_type: { type: "string" },
                  has_dependents: { type: "boolean" },
                  special_care_expenses: { type: "boolean" },
                  emergency_reserve_months: { type: "string" },
                  liquidity_timeline: { type: "string" },
                  portfolio_goal: { type: "string" },
                  cause_vs_sustainability: { type: "string" },
                  liquidity_vs_cause: { type: "string" },
                  conservative_vs_mixed: { type: "string" },
                  recommendation_view: { type: "string" }
                }
              }
            }) || {};
          } catch (e) {}
          await backend.entities.InvestorProfile.create({ ...data, onboarding_complete: true });
        }
      } catch (e) {
        console.error(e);
      }
    })();
    await Promise.all([savePromise, new Promise(r => setTimeout(r, 3000))]);
    window.location.href = "/";
  };

  if (initLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-gray-200 dark:border-mCard border-t-[#85A5FF] dark:border-t-mGreen rounded-full animate-spin" />
      </div>);

  }

  if (phase === "analyzing") {
    return <AnalyzingScreen />;
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <PageHeader title={t("Chat")} subtitle={t("Converse com a IA e monte sua carteira")} mobileTitle={t("Chat")} mobileSubtitle={t("Sua entrevista")} />

      <div className="flex-1 overflow-y-auto min-h-0 space-y-4 pb-4">
        {messages.length === 0 && !loading &&
        <div className="flex flex-col items-center py-8 px-4">
            <div className="flex justify-start w-full max-w-2xl">
               <div className="flex gap-3 w-full">
                 <img src="/brand/invest-chat-avatar.png" alt="Inclusor" className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                 <div className="bg-white dark:bg-mCard rounded-2xl px-5 py-4 text-black dark:text-mText flex-1">
                   <ReactMarkdown className="text-sm prose prose-sm max-w-none dark:prose-invert">{greeting}</ReactMarkdown>
                 </div>
               </div>
            </div>
            <div className="space-y-2 w-full max-w-2xl mt-4">
               {suggestions.map((s) =>
             <button
               key={s}
               onClick={() => sendMessage(s)}
               className="w-full text-left px-4 py-3 rounded-2xl dark:bg-mCard text-sm text-black dark:text-mText border border-mBorder hover:bg-gray-50 dark:hover:bg-mInput transition-colors bg-[#ffffff]">
               
                   {t(s)}
                 </button>
             )}
            </div>
          </div>
        }

        {messages.map((msg, i) => {
          const isUser = msg.role === "user";
          return (
            <div key={i} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
               <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
               isUser ? "bg-mGreen text-onAccent" : "bg-white dark:bg-mCard text-black dark:text-mText"}`
               }>
                 {isUser ?
                 <p className="text-sm whitespace-pre-wrap">{msg.content}</p> :

                 <ReactMarkdown className="text-sm prose prose-sm max-w-none dark:prose-invert">{msg.content}</ReactMarkdown>
                 }
               </div>
            </div>);

        })}

        {loading &&
        <div className="flex justify-start">
            <div className="bg-white dark:bg-mCard rounded-2xl px-4 py-3">
               <div className="flex gap-1">
                 {[0, 150, 300].map((d) =>
               <span key={d} className="w-2 h-2 bg-gray-400 dark:bg-mTextMuted rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
               )}
               </div>
            </div>
          </div>
        }
        <div ref={endRef} />
      </div>

      {!profileComplete && messages.length > 0 && (
        <button
          onClick={handleConcluir}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-gradient-to-r from-accentBlue to-accentPurple text-white text-sm font-semibold hover:scale-[1.02] transition-transform mb-2"
        >
          <CheckCircle2 size={18} />
          {t("Concluir entrevista e ver meu dashboard")}
        </button>
      )}

      <div className="flex items-center gap-2 pt-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder={t("Digite sua mensagem...")}
          className="flex-1 bg-mInput rounded-full px-5 py-3 text-sm text-mText outline-none focus:ring-2 focus:ring-mGreen placeholder:text-mTextMuted" />
        
        <button
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading}
          className="w-12 h-12 rounded-full bg-mGreen flex items-center justify-center hover:scale-110 transition-transform disabled:opacity-40 disabled:hover:scale-100">
          
          <Send size={20} className="text-onAccent" />
        </button>
      </div>
    </div>);

}
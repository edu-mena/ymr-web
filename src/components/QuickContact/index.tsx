// src/components/QuickContact/index.tsx
// Fluxo: qualificação B2B → chat IA.
// O chat passa pelo backend (POST /backend/chat, contrato §6): a chave da Groq e
// o system prompt ficam no servidor; o cliente envia só o perfil e as mensagens.
import { useState, useRef, useEffect } from "react";
import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, X, ChevronLeft, Loader2, Send, Phone, Mail } from "lucide-react";
import { apiFetch, ApiError } from "../../services/api";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const MAX_MESSAGES = 20;      // limite do contrato
const MAX_MESSAGE_CHARS = 2000;

const CONTACT = {
  whatsapp: "https://wa.me/244921400650",
  phone: "+244921400650",
  phoneLabel: "+244 921 400 650",
};

// ─── TYPES ───────────────────────────────────────────────────────────────────
interface QualProfile {
  sector: string;
  size: string;
  need: string;
  urgency: string;
  lang: "pt" | "en";
}

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  text: string;
  ts: Date;
  /** Mostra alternativas de contacto (WhatsApp, telefone, formulário). */
  showContactOptions?: boolean;
}

type ChatTurn = { role: "user" | "assistant"; content: string };

// ─── QUALIFICATION STEPS ─────────────────────────────────────────────────────
const steps = [
  {
    key: "sector",
    question: "Qual é o setor da sua operação?",
    hint: "Selecione o que melhor descreve a sua atividade principal.",
    options: [
      { value: "Oil & Gas / Petróleo", label: "Oil & Gas", sub: "Upstream, midstream, downstream" },
      { value: "Construction / Construção", label: "Construção Civil", sub: "Obras, infraestrutura" },
      { value: "Mining / Mineração", label: "Mineração", sub: "Extração e processamento" },
      { value: "Manufacturing / Indústria", label: "Indústria", sub: "Manufatura, produção" },
      { value: "Agribusiness / Agronegócio", label: "Agronegócio", sub: "Fazendas, processamento" },
      { value: "Other / Outro", label: "Outro setor", sub: "Energia, logística, outro" },
    ],
  },
  {
    key: "size",
    question: "Qual é a escala da sua operação?",
    hint: "Isso ajuda-nos a propor a solução mais adequada.",
    options: [
      { value: "Small (<50 employees)", label: "Pequena", sub: "Menos de 50 colaboradores" },
      { value: "Medium (50–250 employees)", label: "Média", sub: "50 a 250 colaboradores" },
      { value: "Large (250–1000 employees)", label: "Grande", sub: "250 a 1 000 colaboradores" },
      { value: "Enterprise (1000+ employees)", label: "Corporação", sub: "Mais de 1 000 colaboradores" },
    ],
  },
  {
    key: "need",
    question: "Qual é a sua necessidade principal agora?",
    hint: "Selecione o tema mais urgente para a sua operação.",
    options: [
      { value: "Power generation (generators)", label: "Geração de energia", sub: "Geradores, UPS, painéis" },
      { value: "Compressed air (compressors)", label: "Ar comprimido", sub: "Compressores industriais" },
      { value: "Fluid transfer (pumps)", label: "Transferência de fluidos", sub: "Bombas e sistemas de tubagem" },
      { value: "Equipment rental", label: "Aluguer de equipamento", sub: "Projeto temporário ou pontual" },
      { value: "Maintenance & technical support", label: "Manutenção / Suporte técnico", sub: "Corretiva, preventiva, 24/7" },
      { value: "Procurement / Supply chain", label: "Procurement / Supply chain", sub: "Importação, sourcing, logística" },
    ],
  },
  {
    key: "urgency",
    question: "Qual é a urgência desta necessidade?",
    hint: "Somos especialistas em resposta rápida.",
    options: [
      { value: "Critical — need solution within 48h", label: "🔴 Crítica", sub: "Preciso de solução em 48h" },
      { value: "Urgent — within 1–2 weeks", label: "🟠 Urgente", sub: "1 a 2 semanas" },
      { value: "Planned — within 1–3 months", label: "🟡 Planeada", sub: "1 a 3 meses" },
      { value: "Exploratory — researching options", label: "🟢 Exploratória", sub: "Ainda a avaliar opções" },
    ],
  },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function formatTime(d: Date) {
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

async function callChat(profile: QualProfile, messages: ChatTurn[]): Promise<string> {
  const trimmed = messages
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_MESSAGE_CHARS) }));

  const res = await apiFetch("/chat", {
    method: "POST",
    noAuth: true,
    body: JSON.stringify({
      profile: {
        lang: profile.lang,
        sector: profile.sector,
        need: profile.need,
        urgency: profile.urgency,
        company_size: profile.size,
      },
      messages: trimmed,
    }),
  });
  const reply = res?.data?.reply;
  return typeof reply === "string" && reply.trim() ? reply : "Sem resposta.";
}

/** Mensagem amigável para falhas do chat (429 limite, 503 indisponível, outras). */
function chatErrorText(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 429) {
      const minutes = err.retryAfter ? Math.max(1, Math.ceil(err.retryAfter / 60)) : null;
      return minutes
        ? `Recebemos muitas mensagens em pouco tempo. Pode tentar de novo dentro de ${minutes} min ou falar já com a nossa equipa:`
        : "Recebemos muitas mensagens em pouco tempo. Tente de novo daqui a pouco ou fale já com a nossa equipa:";
    }
    if (err.status === 503) {
      return "O assistente está indisponível de momento. A nossa equipa comercial responde-lhe diretamente:";
    }
  }
  return "Não foi possível obter resposta. Tente novamente ou fale diretamente com a nossa equipa:";
}

// ─── STEP INDICATOR ──────────────────────────────────────────────────────────
function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex gap-1.5 items-center">
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          style={{
            width: i === current ? 18 : 6,
            height: 6,
            borderRadius: 9999,
            background: i <= current ? "#1d4ed8" : "#d1d5db",
            transition: "all 0.3s ease",
            display: "inline-block",
          }}
        />
      ))}
    </div>
  );
}

// ─── ALTERNATIVAS DE CONTACTO ────────────────────────────────────────────────
function ContactOptions({ onNavigate }: { onNavigate: () => void }) {
  const linkStyle: CSSProperties = {
    display: "inline-flex", alignItems: "center", gap: 6,
    fontSize: 12, fontWeight: 600, color: "#1d4ed8", textDecoration: "none",
    border: "1px solid #dbeafe", background: "#eff6ff", borderRadius: 8, padding: "5px 9px",
  };
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8, whiteSpace: "normal" }}>
      <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" style={linkStyle}>
        <MessageSquare size={13} aria-hidden="true" /> WhatsApp
      </a>
      <a href={`tel:${CONTACT.phone}`} style={linkStyle}>
        <Phone size={13} aria-hidden="true" /> {CONTACT.phoneLabel}
      </a>
      <Link to="/contact" onClick={onNavigate} style={linkStyle}>
        <Mail size={13} aria-hidden="true" /> Formulário de contacto
      </Link>
    </div>
  );
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function QuickContact() {
  const [open, setOpen] = useState(false);

  // Qualification
  const [step, setStep] = useState(0); // 0–3 = qual, 4 = chat
  const [profile, setProfile] = useState<Partial<QualProfile>>({});

  // Chat
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<ChatTurn[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (step === 4 && open) {
      inputRef.current?.focus();
    }
  }, [step, open]);

  function handleReset() {
    setStep(0);
    setProfile({});
    setMessages([]);
    setHistory([]);
    setInput("");
  }

  function handleClose() {
    setOpen(false);
  }

  // Select option in qualification
  async function handleSelect(key: string, value: string) {
    const updated = { ...profile, [key]: value };
    setProfile(updated);

    if (step < steps.length - 1) {
      setStep((s) => s + 1);
      return;
    }

    // Last step — transition to chat
    const fullProfile = updated as QualProfile;
    fullProfile.lang = "pt";

    setStep(4);

    // Primeira mensagem (não mostrada): resume o perfil em linguagem natural.
    // O system prompt é montado no servidor a partir de `profile`.
    const opening: ChatTurn = {
      role: "user",
      content:
        `Olá! Setor: ${fullProfile.sector}. Dimensão: ${fullProfile.size}. ` +
        `Necessidade: ${fullProfile.need}. Urgência: ${fullProfile.urgency}. ` +
        "Que solução recomendam e qual o próximo passo?",
    };

    setLoading(true);
    try {
      const reply = await callChat(fullProfile, [opening]);
      setHistory([opening, { role: "assistant", content: reply }]);
      setMessages([{ id: Date.now(), role: "assistant", text: reply, ts: new Date() }]);
    } catch (err) {
      setHistory([opening]);
      setMessages([
        {
          id: Date.now(),
          role: "assistant",
          text: chatErrorText(err),
          ts: new Date(),
          showContactOptions: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function sendMessage() {
    const text = input.trim().slice(0, MAX_MESSAGE_CHARS);
    if (!text || loading) return;
    setInput("");

    const userMsg: ChatMessage = { id: Date.now(), role: "user", text, ts: new Date() };
    setMessages((m) => [...m, userMsg]);

    const newHistory: ChatTurn[] = [...history, { role: "user", content: text }];
    setHistory(newHistory);
    setLoading(true);

    try {
      const reply = await callChat(profile as QualProfile, newHistory);
      setHistory((h) => [...h, { role: "assistant", content: reply }]);
      setMessages((m) => [...m, { id: Date.now() + 1, role: "assistant", text: reply, ts: new Date() }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: chatErrorText(err),
          ts: new Date(),
          showContactOptions: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const currentStep = steps[step];
  const isChat = step === 4;

  return (
    <>
      {/* FAB */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Fechar assistente" : "Falar com especialista"}
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 9999,
          background: open ? "#111827" : "#1d4ed8",
          color: "#fff",
          border: "none",
          borderRadius: "50%",
          width: 56,
          height: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 8px 30px rgba(0,0,0,0.25)",
          cursor: "pointer",
          transition: "background 0.2s, transform 0.2s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.08)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        {open ? <X size={22} /> : <MessageSquare size={22} />}
      </button>

      {/* Panel */}
      {open && (
        <div
          style={{
            position: "fixed",
            bottom: 92,
            right: 24,
            width: 360,
            maxWidth: "calc(100vw - 32px)",
            zIndex: 9998,
            background: "#fff",
            borderRadius: 20,
            boxShadow: "0 24px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            animation: "slideUp 0.28s cubic-bezier(.22,1,.36,1)",
          }}
        >
          <style>{`
            @keyframes slideUp {
              from { opacity: 0; transform: translateY(16px) scale(0.97); }
              to   { opacity: 1; transform: translateY(0) scale(1); }
            }
            @keyframes msgIn {
              from { opacity: 0; transform: translateY(6px); }
              to   { opacity: 1; transform: translateY(0); }
            }
            .msg-bubble { animation: msgIn 0.22s ease; }
            .opt-btn {
              display: flex; align-items: flex-start; gap: 10px;
              width: 100%; text-align: left; border: 1.5px solid #e5e7eb;
              border-radius: 12px; padding: 10px 13px; cursor: pointer;
              background: #fff; transition: border-color 0.15s, background 0.15s;
            }
            .opt-btn:hover { border-color: #1d4ed8; background: #eff6ff; }
            .opt-dot {
              width: 8px; height: 8px; border-radius: 50%;
              background: #d1d5db; margin-top: 5px; flex-shrink: 0;
              transition: background 0.15s;
            }
            .opt-btn:hover .opt-dot { background: #1d4ed8; }
          `}</style>

          {/* Header */}
          <div
            style={{
              background: "linear-gradient(135deg, #0f2340 0%, #1d4ed8 100%)",
              padding: "16px 18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: "rgba(255,255,255,0.15)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <MessageSquare size={18} color="#fff" />
              </div>
              <div>
                <p style={{ color: "#fff", fontWeight: 700, fontSize: 14, lineHeight: 1.2, margin: 0 }}>
                  Especialista YMR
                </p>
                <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, margin: 0 }}>
                  {isChat ? "Assistente IA · Online" : `Passo ${step + 1} de ${steps.length}`}
                </p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {isChat && (
                <button
                  onClick={handleReset}
                  title="Recomeçar"
                  style={{
                    background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 8,
                    color: "#fff", padding: "5px 9px", cursor: "pointer", fontSize: 11, fontWeight: 600,
                  }}
                >
                  Reiniciar
                </button>
              )}
              <button
                onClick={handleClose}
                aria-label="Fechar assistente"
                style={{
                  background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 8,
                  color: "#fff", width: 30, height: 30, display: "flex",
                  alignItems: "center", justifyContent: "center", cursor: "pointer",
                }}
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* ── QUALIFICATION FLOW ── */}
          {!isChat && currentStep && (
            <div style={{ padding: "18px 18px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Progress */}
              <StepDots total={steps.length} current={step} />

              {/* Question */}
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: "#111827", margin: "0 0 3px" }}>
                  {currentStep.question}
                </p>
                <p style={{ fontSize: 12, color: "#6b7280", margin: 0 }}>{currentStep.hint}</p>
              </div>

              {/* Options */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {currentStep.options.map((opt) => (
                  <button
                    key={opt.value}
                    className="opt-btn"
                    onClick={() => handleSelect(currentStep.key, opt.value)}
                  >
                    <span className="opt-dot" />
                    <div>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#111827" }}>
                        {opt.label}
                      </p>
                      <p style={{ margin: 0, fontSize: 11, color: "#9ca3af" }}>{opt.sub}</p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Back */}
              {step > 0 && (
                <button
                  onClick={() => setStep((s) => s - 1)}
                  style={{
                    background: "none", border: "none", display: "flex", alignItems: "center",
                    gap: 5, color: "#6b7280", fontSize: 12, cursor: "pointer", padding: 0, width: "fit-content",
                  }}
                >
                  <ChevronLeft size={14} /> Voltar
                </button>
              )}
            </div>
          )}

          {/* ── CHAT ── */}
          {isChat && (
            <>
              {/* Profile summary pill */}
              <div
                style={{
                  padding: "8px 14px",
                  background: "#f8fafc",
                  borderBottom: "1px solid #f1f5f9",
                  display: "flex", gap: 6, flexWrap: "wrap",
                }}
              >
                {[profile.sector, profile.need, profile.urgency]
                  .filter(Boolean)
                  .map((tag, i) => (
                    <span
                      key={i}
                      style={{
                        background: "#e0e7ff", color: "#3730a3",
                        fontSize: 10, fontWeight: 600, padding: "2px 8px",
                        borderRadius: 99, whiteSpace: "nowrap",
                      }}
                    >
                      {(tag as string).split(" /")[0].split("(")[0].trim()}
                    </span>
                  ))}
              </div>

              {/* Messages */}
              <div
                style={{
                  flex: 1, overflowY: "auto", padding: "14px 14px 8px",
                  display: "flex", flexDirection: "column", gap: 10,
                  maxHeight: 320, background: "#f9fafb",
                }}
              >
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="msg-bubble"
                    style={{
                      alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
                      maxWidth: "82%",
                      display: "flex", flexDirection: "column",
                      alignItems: msg.role === "user" ? "flex-end" : "flex-start",
                    }}
                  >
                    <div
                      style={{
                        background: msg.role === "user" ? "#1d4ed8" : "#fff",
                        color: msg.role === "user" ? "#fff" : "#1f2937",
                        borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "4px 16px 16px 16px",
                        padding: "10px 13px",
                        fontSize: 13,
                        lineHeight: 1.55,
                        boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
                        whiteSpace: "pre-wrap",
                        border: msg.role === "assistant" ? "1px solid #e5e7eb" : "none",
                      }}
                    >
                      {msg.text}
                      {msg.showContactOptions && <ContactOptions onNavigate={handleClose} />}
                    </div>
                    <span style={{ fontSize: 10, color: "#9ca3af", marginTop: 3, paddingInline: 4 }}>
                      {formatTime(msg.ts)}
                    </span>
                  </div>
                ))}

                {loading && (
                  <div
                    className="msg-bubble"
                    style={{ alignSelf: "flex-start", background: "#fff", border: "1px solid #e5e7eb", borderRadius: "4px 16px 16px 16px", padding: "10px 14px", boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
                  >
                    <Loader2 size={16} color="#6b7280" style={{ animation: "spin 1s linear infinite" }} />
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "10px 12px", borderTop: "1px solid #e5e7eb", background: "#fff",
                }}
              >
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
                  placeholder="Descreva a sua necessidade..."
                  disabled={loading}
                  style={{
                    flex: 1, border: "1.5px solid #e5e7eb", borderRadius: 10,
                    padding: "9px 12px", fontSize: 13, outline: "none", color: "#111827",
                    background: loading ? "#f9fafb" : "#fff",
                    transition: "border-color 0.15s",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#1d4ed8")}
                  onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")}
                />
                <button
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  style={{
                    background: loading || !input.trim() ? "#e5e7eb" : "#1d4ed8",
                    border: "none", borderRadius: 10, width: 38, height: 38,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: loading || !input.trim() ? "default" : "pointer",
                    transition: "background 0.15s",
                    flexShrink: 0,
                  }}
                >
                  <Send size={16} color={loading || !input.trim() ? "#9ca3af" : "#fff"} />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
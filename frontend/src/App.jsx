import { useState, useRef, useEffect } from "react";

const API_URL = "http://localhost:8000";

const EXAMPLE_QUESTIONS = [
  "Cos'è un contratto secondo il codice civile?",
  "Quali sono i requisiti del contratto?",
  "Cosa si intende per capacità giuridica?",
  "Quando un contratto è nullo?",
];

function ScalesIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v18M3 9l9-6 9 6M5 9l-2 6h4L5 9zm14 0l-2 6h4l-2-6zM3 21h18"/>
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13"/>
      <polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </svg>
  );
}

function SourceIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  );
}

function Spinner() {
  return (
    <div style={{ display: "flex", gap: 5, alignItems: "center", padding: "4px 0" }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: 7, height: 7, borderRadius: "50%", background: "#C8A96E",
          animation: "bounce 1.2s infinite",
          animationDelay: `${i * 0.2}s`
        }}/>
      ))}
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const askQuestion = async (question) => {
    if (!question.trim() || loading) return;
    setError(null);
    setMessages(prev => [...prev, { role: "user", text: question }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setMessages(prev => [...prev, {
        role: "assistant",
        text: data.answer,
        sources: data.sources || [],
      }]);
    } catch (err) {
      setError("Impossibile connettersi all'API. Assicurati che il server sia in esecuzione.");
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => askQuestion(input);
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0F0F13", color: "#E8E4DC", fontFamily: "'Georgia', 'Times New Roman', serif", display: "flex", flexDirection: "column" }}>

      <style>{`
        @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-8px)} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0F0F13; }
        ::-webkit-scrollbar-thumb { background: #2A2A35; border-radius: 3px; }
        textarea:focus { outline: none; }
      `}</style>

      {/* Header */}
      <header style={{ borderBottom: "1px solid #1E1E28", padding: "18px 32px", display: "flex", alignItems: "center", gap: 14, background: "#0F0F13", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ color: "#C8A96E" }}><ScalesIcon /></div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: "0.02em" }}>
            Consulente Legale IA
          </div>
          <div style={{ fontSize: 12, color: "#6B6878", fontFamily: "system-ui, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Codice Civile Italiano · Groq & LangChain
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#4CAF82" }}/>
          <span style={{ fontSize: 12, color: "#6B6878", fontFamily: "system-ui, sans-serif" }}>API attiva</span>
        </div>
      </header>

      {/* Main */}
      <main style={{ flex: 1, maxWidth: 780, width: "100%", margin: "0 auto", padding: "32px 24px", display: "flex", flexDirection: "column", gap: 24 }}>

        {/* Empty state */}
        {messages.length === 0 && (
          <div style={{ textAlign: "center", padding: "48px 0 32px", animation: "fadeIn 0.5s ease" }}>
            <div style={{ color: "#C8A96E", marginBottom: 20, opacity: 0.6 }}>
              <ScalesIcon />
            </div>
            <h1 style={{ fontSize: 28, fontWeight: 400, marginBottom: 10, lineHeight: 1.3 }}>
              Poni una domanda giuridica
            </h1>
            <p style={{ color: "#6B6878", fontSize: 15, fontFamily: "system-ui, sans-serif", marginBottom: 36, maxWidth: 440, margin: "0 auto 36px" }}>
              Risposte precise basate sul Codice Civile italiano, con riferimenti alle fonti.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 520, margin: "0 auto" }}>
              {EXAMPLE_QUESTIONS.map((q, i) => (
                <button key={i} onClick={() => askQuestion(q)} style={{
                  background: "#15151C", border: "1px solid #2A2A35", borderRadius: 10,
                  padding: "12px 18px", color: "#B8B4AC", cursor: "pointer",
                  fontFamily: "Georgia, serif", fontSize: 14, textAlign: "left",
                  lineHeight: 1.5, transition: "all 0.2s"
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#C8A96E"; e.currentTarget.style.color = "#E8E4DC"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "#2A2A35"; e.currentTarget.style.color = "#B8B4AC"; }}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ animation: "fadeIn 0.3s ease", display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
              {msg.role === "user" ? (
                <div style={{ background: "#1A1A24", border: "1px solid #2A2A35", borderRadius: "16px 16px 4px 16px", padding: "12px 18px", maxWidth: "75%", fontSize: 15, lineHeight: 1.6 }}>
                  {msg.text}
                </div>
              ) : (
                <div style={{ maxWidth: "90%", width: "100%" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <div style={{ width: 26, height: 26, borderRadius: "50%", background: "#1E1A12", border: "1px solid #C8A96E40", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <div style={{ color: "#C8A96E", transform: "scale(0.7)" }}><ScalesIcon /></div>
                    </div>
                    <span style={{ fontSize: 12, color: "#6B6878", fontFamily: "system-ui, sans-serif", letterSpacing: "0.06em", textTransform: "uppercase" }}>Consulente IA</span>
                  </div>
                  <div style={{ background: "#13131A", border: "1px solid #1E1E28", borderRadius: "4px 16px 16px 16px", padding: "18px 22px", fontSize: 15, lineHeight: 1.75, color: "#D8D4CC" }}>
                    {msg.text}
                  </div>
                  {msg.sources?.length > 0 && (
                    <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {msg.sources.map((s, j) => (
                        <div key={j} style={{ display: "flex", alignItems: "center", gap: 5, background: "#1A1A24", border: "1px solid #2A2A35", borderRadius: 6, padding: "4px 10px" }}>
                          <div style={{ color: "#C8A96E" }}><SourceIcon /></div>
                          <span style={{ fontSize: 11, color: "#6B6878", fontFamily: "system-ui, sans-serif" }}>{s}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div style={{ animation: "fadeIn 0.2s ease" }}>
              <div style={{ background: "#13131A", border: "1px solid #1E1E28", borderRadius: "4px 16px 16px 16px", padding: "16px 22px", display: "inline-block" }}>
                <Spinner />
              </div>
            </div>
          )}

          {error && (
            <div style={{ background: "#1A0F0F", border: "1px solid #5C2A2A", borderRadius: 10, padding: "12px 16px", color: "#E07070", fontSize: 14, fontFamily: "system-ui, sans-serif" }}>
              ⚠️ {error}
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </main>

      {/* Input */}
      <div style={{ borderTop: "1px solid #1E1E28", background: "#0F0F13", padding: "20px 24px", position: "sticky", bottom: 0 }}>
        <div style={{ maxWidth: 780, margin: "0 auto", display: "flex", gap: 12, alignItems: "flex-end" }}>
          <div style={{ flex: 1, background: "#15151C", border: "1px solid #2A2A35", borderRadius: 14, padding: "12px 16px" }}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Poni una domanda sul diritto italiano..."
              rows={1}
              style={{
                width: "100%", background: "transparent", border: "none", color: "#E8E4DC",
                fontFamily: "Georgia, serif", fontSize: 15, resize: "none",
                lineHeight: 1.6, maxHeight: 120, overflow: "auto"
              }}
              onInput={e => { e.target.style.height = "auto"; e.target.style.height = e.target.scrollHeight + "px"; }}
            />
          </div>
          <button onClick={handleSubmit} disabled={!input.trim() || loading} style={{
            width: 46, height: 46, borderRadius: 12, border: "none",
            background: input.trim() && !loading ? "#C8A96E" : "#2A2A35",
            color: input.trim() && !loading ? "#0F0F13" : "#4A4A55",
            cursor: input.trim() && !loading ? "pointer" : "not-allowed",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.2s", flexShrink: 0
          }}>
            <SendIcon />
          </button>
        </div>
        <p style={{ textAlign: "center", fontSize: 11, color: "#3A3A45", fontFamily: "system-ui, sans-serif", marginTop: 10 }}>
          Premi Invio per inviare · Shift+Invio per andare a capo
        </p>
      </div>
    </div>
  );
}
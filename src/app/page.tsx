"use client";

import { useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };
type Chat = { id: number; title: string; messages: Message[] };

const starters = [
  { icon: "✳", title: "Tulis apa saja", text: "Bantu saya menyusun ide dan membuat tulisan yang jelas." },
  { icon: "⌘", title: "Bantu coding", text: "Jelaskan kode atau bantu saya merancang aplikasi." },
  { icon: "▤", title: "Analisis informasi", text: "Ringkas informasi ini dan temukan poin pentingnya." },
  { icon: "◇", title: "Rencana & strategi", text: "Buatkan rencana kerja yang terstruktur dan realistis." },
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [model, setModel] = useState("NAQUX Default");
  const [modelOpen, setModelOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const activeChat = chats.find((chat) => chat.id === activeId);
  const messages = activeChat?.messages ?? [];

  useEffect(() => {
    try {
      const saved = localStorage.getItem("naqux-chats");
      if (saved) setChats(JSON.parse(saved) as Chat[]);
    } catch { /* Ignore invalid local history. */ }
  }, []);

  useEffect(() => {
    localStorage.setItem("naqux-chats", JSON.stringify(chats));
  }, [chats]);

  function newChat() {
    setActiveId(null);
    setPrompt("");
    setMenuOpen(false);
    textareaRef.current?.focus();
  }

  function sendMessage() {
    const value = prompt.trim();
    if (!value) return;
    const id = activeId ?? Date.now();
    const first = !activeChat;
    const nextMessages: Message[] = [...messages, { role: "user", content: value }];
    if (first) {
      setChats((current) => [{ id, title: value.slice(0, 42), messages: nextMessages }, ...current]);
      setActiveId(id);
    } else {
      setChats((current) => current.map((chat) => chat.id === id ? { ...chat, messages: nextMessages } : chat));
    }
    setPrompt("");
  }

  function chooseStarter(text: string) {
    setPrompt(text);
    textareaRef.current?.focus();
  }

  return (
    <div className="app-shell">
      {menuOpen && <button className="mobile-scrim" aria-label="Tutup menu" onClick={() => setMenuOpen(false)} />}
      <aside className={menuOpen ? "sidebar sidebar-open" : "sidebar"}>
        <div className="sidebar-head">
          <a className="brand" href="#" onClick={(event) => { event.preventDefault(); newChat(); }}>
            <span className="brand-mark">N</span><span className="brand-name">NAQUX</span>
          </a>
          <button className="icon-button sidebar-close" aria-label="Tutup navigasi" onClick={() => setMenuOpen(false)}>×</button>
          <button className="icon-button sidebar-collapse" aria-label="Tutup navigasi" onClick={() => setMenuOpen(false)}>◧</button>
        </div>
        <button className="new-chat" onClick={newChat}><span>＋</span> Chat baru</button>
        <div className="side-section">
          <div className="side-label">RUANG KERJA</div>
          <button className="side-link selected" onClick={newChat}><span>◉</span> Chat</button>
          <div className="side-label history-label">TERBARU</div>
          <div className="history-list">
            {chats.length === 0 ? <p className="empty-history">Percakapan Anda akan muncul di sini.</p> : chats.map((chat) => (
              <button key={chat.id} className={activeId === chat.id ? "history-item history-active" : "history-item"} onClick={() => { setActiveId(chat.id); setMenuOpen(false); }}>{chat.title}</button>
            ))}
          </div>
        </div>
        <div className="sidebar-bottom">
          <div className="profile-avatar">N</div>
          <div className="profile-copy"><strong>NAQUX Workspace</strong><span>Preview version</span></div>
          <span className="profile-more">•••</span>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" aria-label="Buka navigasi" onClick={() => setMenuOpen(true)}>☰</button>
            <div className="model-wrap">
              <button className="model-select" onClick={() => setModelOpen(!modelOpen)}>{model} <span>⌄</span></button>
              {modelOpen && <div className="model-menu">
                {["NAQUX Default", "OpenAI", "Gemini", "Claude"].map((name) => <button key={name} onClick={() => { setModel(name); setModelOpen(false); }}>{name}{name === model ? "  ✓" : ""}</button>)}
                <small>Provider tersedia setelah integrasi API.</small>
              </div>}
            </div>
          </div>
          <button className="share-button" onClick={() => { if (navigator.share) void navigator.share({ title: "NAQUX AI", url: location.href }); else navigator.clipboard?.writeText(location.href); }}>↗ <span>Bagikan</span></button>
        </header>

        <section className={messages.length ? "conversation conversation-active" : "conversation"}>
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-symbol">✳</div>
              <h1>Apa yang bisa saya bantu?</h1>
              <p>Mulai percakapan dengan NAQUX. Satu ruang kerja untuk ide, analisis, dan produktivitas Anda.</p>
              <div className="starter-grid">
                {starters.map((item) => <button className="starter-card" key={item.title} onClick={() => chooseStarter(item.text)}><span className="starter-icon">{item.icon}</span><strong>{item.title}</strong><span>{item.text}</span></button>)}
              </div>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((message, index) => <div className={message.role === "user" ? "message-row user-row" : "message-row"} key={index}>
                {message.role === "assistant" && <span className="message-logo">N</span>}
                <div className={message.role === "user" ? "message user-message" : "message"}>{message.content}</div>
              </div>)}
              <div className="backend-note">Pesan tersimpan di riwayat lokal. Respons AI belum aktif karena provider API belum dikonfigurasi.</div>
            </div>
          )}
        </section>

        <footer className="composer-zone">
          <div className="composer">
            <textarea ref={textareaRef} value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder="Kirim pesan ke NAQUX" rows={1} />
            <div className="composer-bottom">
              <div className="composer-actions">
                <button className="attach-button" onClick={() => alert("Fitur lampiran akan diaktifkan pada tahap integrasi berikutnya.")}>＋ <span>Lampirkan</span></button>
                <button className="attach-button" onClick={() => setModelOpen(!modelOpen)}>◈ <span>{model}</span></button>
              </div>
              <button className="send-button" aria-label="Kirim pesan" onClick={sendMessage} disabled={!prompt.trim()}>↑</button>
            </div>
          </div>
          <p className="composer-disclaimer">NAQUX dapat membuat kesalahan. Periksa kembali informasi penting.</p>
        </footer>
      </main>
    </div>
  );
}

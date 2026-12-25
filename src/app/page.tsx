"use client";

import { useState } from "react";

const suggestions = [
  { icon: "✦", text: "Bantu saya menyusun rencana bisnis yang realistis." },
  { icon: "⌘", text: "Jelaskan topik kompleks dengan bahasa sederhana." },
  { icon: "↗", text: "Buat ringkasan dan poin tindakan dari sebuah ide." },
  { icon: "◈", text: "Bantu saya menulis, memperbaiki, atau menganalisis kode." }
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [notice, setNotice] = useState("");

  function submitPrompt() {
    if (!prompt.trim()) {
      setNotice("Tulis pesan terlebih dahulu.");
      return;
    }
    setNotice("Antarmuka NAQUX sudah berjalan. Integrasi model AI belum diaktifkan; API provider akan disambungkan pada tahap berikutnya.");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">N</div>
          <div><div className="brand-name">NAQUX</div><div className="brand-sub">AI WORKSPACE</div></div>
        </div>
        <button className="new-chat" onClick={() => { setPrompt(""); setNotice(""); }}>＋　New conversation</button>
        <div>
          <div className="nav-label">WORKSPACE</div>
          <div className="nav-item active"><span className="nav-icon">◉</span> Chat</div>
          <div className="nav-item"><span className="nav-icon">◷</span> History</div>
          <div className="nav-item"><span className="nav-icon">▧</span> Library</div>
        </div>
        <div>
          <div className="nav-label">PREFERENCES</div>
          <div className="nav-item"><span className="nav-icon">◇</span> AI providers</div>
          <div className="nav-item"><span className="nav-icon">⚙</span> Settings</div>
        </div>
        <div className="sidebar-bottom">
          <div className="profile"><div className="avatar">N</div><div><div className="profile-name">NAQUX User</div><div className="profile-plan">Workspace preview</div></div></div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-title">Workspace <span style={{ color: "#626c80" }}>/</span> New chat</div>
          <div className="status"><span className="status-dot" /> Interface ready</div>
        </header>

        <section className="content">
          <div className="eyebrow">One workspace. Multiple AI models.</div>
          <h1>Think bigger.<br /><span className="gradient-text">Work smarter.</span></h1>
          <p className="intro">Selamat datang di NAQUX. Ruang kerja AI terpadu untuk membantu Anda berpikir, membuat, menganalisis, dan menyelesaikan pekerjaan.</p>

          <div className="provider-row">
            <div className="provider"><strong>OpenAI</strong> · planned</div>
            <div className="provider"><strong>Gemini</strong> · planned</div>
            <div className="provider"><strong>Claude</strong> · planned</div>
            <div className="provider">＋ Add provider</div>
          </div>

          <div className="prompt-grid">
            {suggestions.map((item) => (
              <button className="prompt-card" key={item.text} onClick={() => { setPrompt(item.text); setNotice(""); }}>
                <span>{item.icon}</span>{item.text}
              </button>
            ))}
          </div>

          <div className="chat-area">
            <div className={notice ? "notice show" : "notice"}>{notice}</div>
            <div className="composer">
              <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submitPrompt(); } }} placeholder="Kirim pesan ke NAQUX..." />
              <div className="composer-footer">
                <div className="composer-tools">
                  <button className="tool-btn" type="button" onClick={() => setNotice("Upload file akan tersedia setelah modul file ditambahkan.")}>＋ Attach</button>
                  <button className="tool-btn" type="button" onClick={() => setNotice("Pemilihan provider akan tersedia setelah integrasi AI diaktifkan.")}>◈ Model</button>
                </div>
                <button className="send-btn" onClick={submitPrompt}>Send　↑</button>
              </div>
            </div>
            <div className="disclaimer">NAQUX preview · Respons AI belum aktif sampai provider API dikonfigurasi.</div>
          </div>
        </section>
      </main>
    </div>
  );
}
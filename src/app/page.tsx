"use client";
import { useEffect, useRef, useState } from "react";
type Message = { role: "user"; content: string; files?: string[] };
type Chat = { id: string; title: string; updatedAt: number; messages: Message[] };
const suggestions = [
 {icon:"✳",title:"Tulis & kembangkan ide",detail:"Ubah gagasan menjadi tulisan yang terstruktur.",prompt:"Bantu saya mengembangkan ide menjadi tulisan yang terstruktur."},
 {icon:"⌘",title:"Bangun sesuatu",detail:"Rancang aplikasi, produk, atau solusi teknis.",prompt:"Bantu saya merancang sebuah aplikasi dari awal."},
 {icon:"◫",title:"Analisis informasi",detail:"Temukan pola, poin penting, dan kesimpulan.",prompt:"Bantu saya menganalisis informasi dan menemukan poin penting."},
 {icon:"◇",title:"Susun strategi",detail:"Buat rencana kerja yang jelas dan realistis.",prompt:"Buatkan rencana kerja yang jelas dan realistis."}
];
export default function Home(){
 const [prompt,setPrompt]=useState(""); const [chats,setChats]=useState<Chat[]>([]); const [activeId,setActiveId]=useState<string|null>(null);
 const [menuOpen,setMenuOpen]=useState(false); const [theme,setTheme]=useState<"dark"|"light">("dark"); const [files,setFiles]=useState<string[]>([]); const [loaded,setLoaded]=useState(false);
 const textareaRef=useRef<HTMLTextAreaElement>(null); const fileRef=useRef<HTMLInputElement>(null);
 const activeChat=chats.find(c=>c.id===activeId); const messages=activeChat?.messages??[];
 useEffect(()=>{try{const saved=localStorage.getItem("naqux-chats-v2");const t=localStorage.getItem("naqux-theme");if(saved)setChats(JSON.parse(saved) as Chat[]);if(t==="light"||t==="dark")setTheme(t);}catch{/* ignore invalid local data */}setLoaded(true);},[]);
 useEffect(()=>{if(loaded)localStorage.setItem("naqux-chats-v2",JSON.stringify(chats));},[chats,loaded]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;if(loaded)localStorage.setItem("naqux-theme",theme);},[theme,loaded]);
 function newChat(){setActiveId(null);setPrompt("");setFiles([]);setMenuOpen(false);textareaRef.current?.focus();}
 function sendMessage(){const value=prompt.trim();if(!value&&files.length===0)return;const id=activeId??crypto.randomUUID();const msg:Message={role:"user",content:value,files};setChats(current=>{const existing=current.find(c=>c.id===id);if(existing)return current.map(c=>c.id===id?{...c,updatedAt:Date.now(),messages:[...c.messages,msg]}:c);return[{id,title:(value||files[0]||"Percakapan baru").slice(0,46),updatedAt:Date.now(),messages:[msg]},...current];});setActiveId(id);setPrompt("");setFiles([]);if(textareaRef.current)textareaRef.current.style.height="auto";}
 function removeChat(id:string){setChats(current=>current.filter(c=>c.id!==id));if(activeId===id)setActiveId(null);}
 return <div className="app-shell">
 {menuOpen&&<button className="mobile-scrim" aria-label="Tutup navigasi" onClick={()=>setMenuOpen(false)}/>}
 <aside className={menuOpen?"sidebar sidebar-open":"sidebar"}>
  <div className="sidebar-head"><button className="brand" onClick={newChat} aria-label="NAQUX beranda"><span className="brand-mark"><img src="/1798486783439.jpg" alt="" /></span><span className="brand-name">NAQUX</span></button><button className="icon-button sidebar-close" aria-label="Tutup navigasi" onClick={()=>setMenuOpen(false)}>×</button><button className="icon-button sidebar-collapse" aria-label="Tutup navigasi" onClick={()=>setMenuOpen(false)}>◧</button></div>
  <button className="new-chat" onClick={newChat}><span>＋</span> Percakapan baru</button>
  <div className="side-section"><div className="side-label">RUANG KERJA</div><button className="side-link selected" onClick={newChat}><span>◉</span> Chat <span className="side-link-arrow">⌘ K</span></button><div className="side-label history-label">RIWAYAT</div>
   <div className="history-list">{chats.length===0?<p className="empty-history">Percakapan Anda akan tampil di sini.</p>:chats.slice().sort((a,b)=>b.updatedAt-a.updatedAt).map(chat=><div className={activeId===chat.id?"history-wrap history-active":"history-wrap"} key={chat.id}><button className="history-item" onClick={()=>{setActiveId(chat.id);setMenuOpen(false);}}>{chat.title}</button><button className="history-delete" aria-label={"Hapus "+chat.title} onClick={()=>removeChat(chat.id)}>×</button></div>)}</div>
  </div>
  <div className="sidebar-bottom"><div className="profile-avatar"><img src="/1000163539.png" alt="" /></div><div className="profile-copy"><strong>NAQUX Workspace</strong><span>Ruang kerja pribadi</span></div><span className="online-dot"/></div>
 </aside>
 <main className="main-panel">
  <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" aria-label="Buka navigasi" onClick={()=>setMenuOpen(true)}>☰</button><div className="topbar-brand">NAQUX</div><span className="topbar-divider">/</span><span className="topbar-context">Workspace</span></div><div className="topbar-actions"><span className="status-pill"><i/> Preview</span><button className="icon-button theme-button" aria-label="Ganti tema" title="Ganti tema" onClick={()=>setTheme(theme==="dark"?"light":"dark")}>{theme==="dark"?"☼":"☾"}</button></div></header>
  <section className={messages.length?"conversation conversation-active":"conversation"}>
   {messages.length===0?<div className="welcome"><div className="welcome-eyebrow"><span className="welcome-spark">✳</span> RUANG KERJA AI</div><h1>Apa yang ingin kamu<br/><span>kerjakan hari ini?</span></h1><p>Tanyakan apa saja, cari ide, tulis, analisis, atau pecahkan masalah bersama NAQUX.</p><div className="starter-grid">{suggestions.map(item=><button className="starter-card" key={item.title} onClick={()=>{setPrompt(item.prompt);textareaRef.current?.focus();}}><span className="starter-icon">{item.icon}</span><span className="starter-arrow">↗</span><strong>{item.title}</strong><span className="starter-detail">{item.detail}</span></button>)}</div></div>
   :<div className="message-list"><div className="conversation-heading"><span>CONVERSATION</span><strong>{activeChat?.title}</strong></div>{messages.map((message,index)=><div className="message-row user-row" key={index}><div className="message user-message">{message.content}{message.files&&message.files.length>0&&<div className="message-files">{message.files.map(file=><span key={file}>▧ {file}</span>)}</div>}</div><div className="user-avatar"><img src="/1000163539.png" alt="" /></div></div>)}<div className="integration-notice"><span>✳</span><div><strong>Mesin AI belum dihubungkan</strong><p>Antarmuka chat sudah siap. Koneksi model AI belum diaktifkan; jawaban otomatis belum tersedia.</p></div></div></div>}
  </section>
  <footer className="composer-zone"><div className="composer">{files.length>0&&<div className="file-chips">{files.map(file=><span key={file}>▧ {file}<button onClick={()=>setFiles(current=>current.filter(item=>item!==file))} aria-label={"Hapus "+file}>×</button></span>)}</div>}<textarea ref={textareaRef} value={prompt} onChange={event=>{setPrompt(event.target.value);const el=event.target;el.style.height="auto";el.style.height=Math.min(el.scrollHeight,180)+"px";}} onKeyDown={event=>{if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();sendMessage();}}} placeholder="Kirim pesan ke NAQUX" rows={1}/><div className="composer-bottom"><div className="composer-actions"><input ref={fileRef} className="visually-hidden" type="file" multiple onChange={event=>setFiles(current=>[...current,...Array.from(event.target.files??[]).map(file=>file.name)])}/><button className="attach-button" onClick={()=>fileRef.current?.click()}><span className="attach-plus">＋</span><span>Tambahkan file</span></button><span className="model-label"><span className="model-dot"/> NAQUX</span></div><button className="send-button" aria-label="Kirim pesan" onClick={sendMessage} disabled={!prompt.trim()&&files.length===0}>↑</button></div></div><p className="composer-disclaimer">NAQUX dapat membuat kesalahan. Periksa informasi penting.</p></footer>
 </main></div>;
}

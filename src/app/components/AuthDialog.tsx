"use client";

import { FormEvent, useState } from "react";
import { supabase } from "@/lib/supabase";

type Props = { onClose: () => void };

export default function AuthDialog({ onClose }: Props) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    try {
      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (authError) throw authError;
        if (data.session) {
          onClose();
        } else {
          setMessage("Pendaftaran berhasil. Periksa email untuk verifikasi akun sebelum masuk.");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) throw authError;
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="auth-close" onClick={onClose} aria-label="Tutup">×</button>
        <div className="auth-brand-mark"><img src="/1000163539.png" alt="NAQUX" /></div>
        <div className="auth-eyebrow">AKUN NAQUX</div>
        <h2 id="auth-title">{mode === "signin" ? "Selamat datang kembali" : "Buat akun NAQUX"}</h2>
        <p className="auth-subtitle">{mode === "signin" ? "Masuk untuk melanjutkan ruang kerja Anda." : "Daftar untuk mulai menggunakan ruang kerja pribadi."}</p>
        <form onSubmit={submit} className="auth-form">
          <label htmlFor="naqux-email">Email</label>
          <input id="naqux-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@email.com" required />
          <label htmlFor="naqux-password">Kata sandi</label>
          <input id="naqux-password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Minimal 6 karakter" required />
          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-message" role="status">{message}</p>}
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Memproses..." : mode === "signin" ? "Masuk" : "Daftar"}</button>
        </form>
        <p className="auth-switch">{mode === "signin" ? "Belum punya akun?" : "Sudah punya akun?"} <button onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(""); setMessage(""); }}>{mode === "signin" ? "Daftar" : "Masuk"}</button></p>
      </section>
    </div>
  );
}

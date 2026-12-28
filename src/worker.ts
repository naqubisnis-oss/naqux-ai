export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  AI_API_URL?: string;
  AI_API_KEY?: string;
  AI_MODEL?: string;
  SUPABASE_URL?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
}

type ChatRole = "user" | "assistant";
type ChatMessage = { role: ChatRole; content: string };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

function isMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (item.role === "user" || item.role === "assistant")
    && typeof item.content === "string"
    && item.content.trim().length > 0
    && item.content.length <= 12_000;
}

async function handleChat(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") {
    return json({ error: { code: "METHOD_NOT_ALLOWED", message: "Gunakan POST." } }, 405);
  }

  const origin = request.headers.get("origin");
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return json({ error: { code: "UNAUTHORIZED", message: "Silakan masuk sebelum menggunakan chat." } }, 401);
  }
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) {
    return json({ error: { code: "AUTH_NOT_CONFIGURED", message: "Verifikasi akun belum dikonfigurasi pada Cloudflare." } }, 503);
  }
  try {
    const authResponse = await fetch(`${env.SUPABASE_URL.endsWith("/") ? env.SUPABASE_URL.slice(0, -1) : env.SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: env.SUPABASE_PUBLISHABLE_KEY,
        authorization,
      },
    });
    if (!authResponse.ok) {
      return json({ error: { code: "UNAUTHORIZED", message: "Sesi login tidak valid atau sudah kedaluwarsa." } }, 401);
    }
  } catch {
    return json({ error: { code: "AUTH_UNAVAILABLE", message: "Layanan autentikasi tidak dapat dijangkau." } }, 502);
  }
  if (origin && origin !== new URL(request.url).origin) {
    return json({ error: { code: "FORBIDDEN_ORIGIN", message: "Origin tidak diizinkan." } }, 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: { code: "INVALID_JSON", message: "Body harus berupa JSON valid." } }, 400);
  }

  const messages = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30 || !messages.every(isMessage)) {
    return json({
      error: {
        code: "INVALID_MESSAGES",
        message: "messages harus berisi 1–30 pesan user/assistant; setiap konten maksimal 12.000 karakter.",
      },
    }, 400);
  }

  if (!env.AI_API_URL || !env.AI_API_KEY || !env.AI_MODEL) {
    return json({
      error: {
        code: "AI_NOT_CONFIGURED",
        message: "Penyedia AI belum dikonfigurasi pada environment Cloudflare.",
      },
    }, 503);
  }

  let upstream: Response;
  try {
    upstream = await fetch(env.AI_API_URL, {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.AI_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: env.AI_MODEL,
        messages: [
          { role: "system", content: "Kamu adalah NAQUX, asisten AI yang membantu dengan jelas, akurat, dan profesional. Jawab dalam bahasa yang digunakan pengguna." },
          ...messages,
        ],
        stream: false,
      }),
      signal: AbortSignal.timeout(55_000),
    });
  } catch {
    return json({ error: { code: "AI_UPSTREAM_UNAVAILABLE", message: "Layanan AI tidak dapat dijangkau. Coba lagi." } }, 502);
  }

  if (!upstream.ok) {
    // Do not forward upstream response bodies; they may contain provider diagnostics or secrets.
    return json({
      error: {
        code: "AI_UPSTREAM_ERROR",
        message: upstream.status === 429
          ? "Layanan AI sedang membatasi permintaan. Coba beberapa saat lagi."
          : "Layanan AI gagal memproses permintaan.",
      },
    }, upstream.status === 429 ? 429 : 502);
  }

  let result: unknown;
  try {
    result = await upstream.json();
  } catch {
    return json({ error: { code: "AI_INVALID_RESPONSE", message: "Respons layanan AI tidak valid." } }, 502);
  }

  const content = (result as {
    choices?: Array<{ message?: { content?: unknown } }>;
  })?.choices?.[0]?.message?.content;

  if (typeof content !== "string" || !content.trim()) {
    return json({ error: { code: "AI_EMPTY_RESPONSE", message: "Layanan AI tidak mengembalikan jawaban." } }, 502);
  }

  return json({ message: { role: "assistant", content: content.trim() } });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/chat") {
      return handleChat(request, env);
    }
    return env.ASSETS.fetch(request);
  },
} satisfies { fetch(request: Request, env: Env): Promise<Response> };

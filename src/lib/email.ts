/**
 * Envio de email pela API do Resend (resend.com). Sem RESEND_API_KEY, nada é enviado
 * e o resultado fica como "skipped" no histórico.
 */
export type SendResult = { status: "sent" | "skipped" | "error"; error?: string };

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Texto simples → HTML seguro, com links clicáveis. */
export function textToHtml(text: string): string {
  const safe = escapeHtml(text).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>');
  return `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1a1d1f">${safe.replace(/\n/g, "<br>")}</div>`;
}

export async function sendEmail(to: string, subject: string, text: string, replyTo?: string | null): Promise<SendResult> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return { status: "skipped", error: "Email não configurado (RESEND_API_KEY / EMAIL_FROM)" };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text, html: textToHtml(text), ...(replyTo ? { reply_to: replyTo } : {}) }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return { status: "error", error: `Resend ${res.status}: ${(await res.text()).slice(0, 200)}` };
    return { status: "sent" };
  } catch (e) {
    return { status: "error", error: e instanceof Error ? e.message : String(e) };
  }
}

export const isEmailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

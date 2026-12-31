import { createClient } from "jsr:@supabase/supabase-js@2.112.3";

const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const esc = (value: string) => value.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char] || char));

Deno.serve(async (req) => {
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": req.headers.get("access-control-request-headers") || "authorization,apikey,x-client-info,content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
  const reply = (data: unknown, status = 200) => Response.json(data, { status, headers: cors });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);

  try {
    const { data: { user } } = await db.auth.getUser((req.headers.get("authorization") || "").replace(/^Bearer /i, ""));
    const { data: profile } = user
      ? await db.from("profiles").select("role,active").eq("id", user.id).maybeSingle()
      : { data: null };
    if (!user || !profile?.active || !["admin", "super_admin"].includes(profile.role)) {
      return reply({ error: "Forbidden" }, 403);
    }

    const payload = await req.json();
    const kind = payload.kind;
    const recipient = String(kind === "test" ? (payload.recipient || user.email || "") : (payload.recipient || "")).trim();
    const subject = String(payload.subject || "").trim();
    const body = String(payload.body || "").trim();
    const html = String(payload.html || "").trim();
    const id = String(payload.id || "");
    if (!['test', 'manual'].includes(kind) || !recipient || !/^\S+@\S+\.\S+$/.test(recipient) || recipient.length > 254 ||
        !subject || subject.length > 180 || /[\r\n]/.test(subject) || !body || body.length > 6000 ||
        html.length > 250000 || !/^[0-9a-f-]{36}$/i.test(id)) {
      return reply({ error: "Datos inválidos" }, 400);
    }

    const { count } = await db.from("manual_email_history").select("id", { count: "exact", head: true })
      .eq("actor", user.id).gte("created_at", new Date(Date.now() - 3600000).toISOString());
    if (count === null || count >= 20) return reply({ error: "Límite de envíos alcanzado" }, 429);

    const { error: inserted } = await db.from("manual_email_history").insert({
      id, actor: user.id, recipient, subject, kind,
    });
    if (inserted) return reply({ error: "Envío ya registrado o no disponible" }, 409);

    const apiKey = Deno.env.get("RESEND_API_KEY");
    if (!apiKey) {
      await db.from("manual_email_history").update({ state: "failed" }).eq("id", id);
      return reply({ error: "No está configurado el proveedor de correo" }, 502);
    }

    const fallbackHtml = `<div style="font-family:Arial;max-width:560px;margin:auto"><div style="background:#062c20;color:white;padding:24px">Ometepe Travel</div><div style="padding:24px"><h2>${esc(subject)}</h2><p>${esc(body).replace(/\n/g, "<br>")}</p><p>Equipo Ometepe Travel</p></div></div>`;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `manual/${id}` },
      body: JSON.stringify({
        from: "Ometepe Travel <hola@ometepetravel.com>",
        to: [recipient],
        subject: kind === "test" ? `[Prueba] ${subject}` : subject,
        html: html || fallbackHtml,
        text: body,
        reply_to: "hola@ometepetravel.com",
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) {
      await db.from("manual_email_history").update({ state: "failed" }).eq("id", id);
      return reply({ error: "No se pudo confirmar el envío" }, 502);
    }
    const provider = (await res.json()).id;
    const { error: saved } = await db.from("manual_email_history").update({ state: "sent", provider_id: provider }).eq("id", id);
    return reply({ accepted: true, historySaved: !saved });
  } catch {
    return reply({ error: "Error interno" }, 500);
  }
});

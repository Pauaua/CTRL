import { resend } from "@/lib/resend";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { nombre, social, email, mensaje } = body;

  if (!nombre || !email || !mensaje) {
    return Response.json({ error: "Campos requeridos faltantes" }, { status: 400 });
  }

  if (!process.env.RESEND_API_KEY) {
    console.info("Resend no configurado — se omite mensaje de contacto");
    return Response.json({ ok: true });
  }

  await resend.emails.send({
    from: process.env.RESEND_FROM!,
    to: process.env.RESEND_ADMIN_EMAIL!,
    replyTo: email,
    subject: `Contacto desde ALT: ${nombre}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:2rem;">
        <h2 style="color:#2d6a4f;">Nuevo mensaje de contacto — ALT</h2>
        <table style="width:100%;border-collapse:collapse;margin-top:1rem;">
          <tr><td style="padding:0.5rem;font-weight:600;width:130px;">Nombre</td>
              <td style="padding:0.5rem;">${nombre}</td></tr>
          <tr style="background:#f4f4f4;"><td style="padding:0.5rem;font-weight:600;">Red social</td>
              <td style="padding:0.5rem;">${social || "—"}</td></tr>
          <tr><td style="padding:0.5rem;font-weight:600;">Correo</td>
              <td style="padding:0.5rem;">${email}</td></tr>
          <tr style="background:#f4f4f4;"><td style="padding:0.5rem;font-weight:600;vertical-align:top;">Mensaje</td>
              <td style="padding:0.5rem;">${mensaje.replace(/\n/g, "<br>")}</td></tr>
        </table>
      </div>
    `,
  });

  return Response.json({ ok: true });
}

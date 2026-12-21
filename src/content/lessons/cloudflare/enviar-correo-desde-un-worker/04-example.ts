import { EmailMessage } from "cloudflare:email";
import { createMimeMessage } from "mimetext";

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const msg = createMimeMessage();
    msg.setSender({ name: "Alertas", addr: "alertas@ejemplo.com" });
    msg.setRecipient("equipo@ejemplo.com");
    msg.setSubject("Umbral de errores superado");
    msg.addMessage({
      contentType: "text/plain",
      data: "La tasa de 5xx lleva diez minutos por encima del dos por ciento.",
    });

    const aviso = new EmailMessage("alertas@ejemplo.com", "equipo@ejemplo.com", msg.asRaw());
    ctx.waitUntil(env.CORREO.send(aviso));

    return new Response("recibido", { status: 202 });
  },
} satisfies ExportedHandler<Env>;

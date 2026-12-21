import PostalMime from "postal-mime";

export default {
  async email(message, env, ctx): Promise<void> {
    const correo = await new PostalMime().parse(message.raw);
    const asunto = correo.subject ?? "sin asunto";
    const cuerpo = correo.text ?? "";

    const ticket = {
      remitente: message.from,
      asunto,
      resumen: cuerpo.slice(0, 500),
      adjuntos: correo.attachments.length,
      recibido: new Date().toISOString(),
    };

    await env.TICKETS.send(ticket);
    ctx.waitUntil(env.AUDITORIA.put(`correo:${crypto.randomUUID()}`, JSON.stringify(ticket)));
    await message.forward("soporte@ejemplo.com");
  },
} satisfies ExportedHandler<Env>;

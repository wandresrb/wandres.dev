export default {
  async email(message, env, ctx): Promise<void> {
    const permitidos = ["ejemplo.com", "socio.com"];
    const dominio = message.from.split("@").at(-1) ?? "";

    if (!permitidos.includes(dominio)) {
      message.setReject("Remitente no autorizado");
      return;
    }
    if (message.rawSize > 5_000_000) {
      message.setReject("Mensaje demasiado grande");
      return;
    }
    await message.forward("soporte@ejemplo.com");
  },
} satisfies ExportedHandler<Env>;

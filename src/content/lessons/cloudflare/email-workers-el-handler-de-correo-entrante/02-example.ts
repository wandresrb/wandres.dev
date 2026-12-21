export default {
  async email(message, env, ctx): Promise<void> {
    console.log(`de ${message.from} para ${message.to}`);
    await message.forward("soporte@ejemplo.com");
  },
} satisfies ExportedHandler<Env>;

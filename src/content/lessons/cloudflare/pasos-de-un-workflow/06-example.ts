// El estado del primer paso sigue disponible tras el sueño
await step.do("hacer seguimiento", async () => {
  await email(datos.email, datos.id);
});

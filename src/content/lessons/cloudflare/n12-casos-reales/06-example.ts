async scheduled(controller, env, ctx) {
  const filas = await env.DB.prepare(
    "SELECT producto, SUM(total) AS ventas FROM pedidos " +
      "WHERE creado > ? GROUP BY producto",
  ).bind(inicioSemana()).all();
  const cuerpo = componerInforme(filas.results);
  await enviarEmail(env, "equipo@ejemplo.com", "Informe semanal", cuerpo);
}

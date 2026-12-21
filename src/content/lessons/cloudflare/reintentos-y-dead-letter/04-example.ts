try {
  await enviarCorreo(mensaje.body, env);
  mensaje.ack();
} catch (error) {
  if (esPermanente(error)) {
    // no mejorara con el tiempo: regístralo y sácalo del sistema
    await env.DB.prepare("INSERT INTO descartes VALUES (?, ?)")
      .bind(mensaje.id, String(error))
      .run();
    mensaje.ack();
  } else {
    const espera = Math.min(2 ** mensaje.attempts * 10, 3600);
    mensaje.retry({ delaySeconds: espera });
  }
}

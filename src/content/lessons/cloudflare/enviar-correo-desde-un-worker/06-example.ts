async function enviar(env: Env, destino: string, asunto: string, html: string) {
  const respuesta = await fetch("https://api.proveedor.com/v1/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.CLAVE_CORREO}`,
      "Content-Type": "application/json",
      "Idempotency-Key": await claveIdempotente(destino, asunto),
    },
    body: JSON.stringify({
      from: "Producto <hola@ejemplo.com>",
      to: destino,
      subject: asunto,
      html,
    }),
  });

  if (!respuesta.ok) {
    throw new Error(`envio fallido: ${respuesta.status}`);
  }
}

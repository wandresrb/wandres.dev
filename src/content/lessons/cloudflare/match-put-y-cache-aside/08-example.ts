const acierto = await cache.match(clave);

if (acierto) {
  const edad = Number(acierto.headers.get("age") ?? "0");
  if (edad > 300) {
    ctx.waitUntil(regenerarYGuardar(clave, env, cache));
  }
  return acierto; // nadie espera al recalculo
}

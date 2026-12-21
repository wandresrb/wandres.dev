async function identidadDeAccess(request: Request, env: Env) {
  const jwt = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!jwt) return null;

  // las claves publicas del equipo viven en el endpoint de certificados
  const claves = await obtenerClaves(env.ACCESS_TEAM_DOMAIN);
  const payload = await verificarJwt(jwt, claves, env.ACCESS_AUD);
  return payload ? { correo: payload.email, sujeto: payload.sub } : null;
}

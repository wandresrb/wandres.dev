import { createRemoteJWKSet, jwtVerify } from "jose";

const EQUIPO = "miequipo";
const AUD = "b1c2...tu-aud-tag";
const EMISOR = `https://${EQUIPO}.cloudflareaccess.com`;

const claves = createRemoteJWKSet(new URL(`${EMISOR}/cdn-cgi/access/certs`), {
  cooldownDuration: 30_000,
  cacheMaxAge: 600_000,
});

export async function identidad(request: Request) {
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return null;
  const { payload } = await jwtVerify(token, claves, {
    issuer: EMISOR,
    audience: AUD,
    clockTolerance: 30,
  });
  if (payload.type === "org") return null;
  return payload as { sub: string; email?: string; common_name?: string };
}

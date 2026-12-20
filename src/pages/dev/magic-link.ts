import type { APIRoute } from "astro";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const notFound = () => new Response(null, { status: 404 });
  if (!import.meta.env.DEV) return notFound();
  const email = url.searchParams.get("email");
  if (!email) return notFound();
  const [{ isLocalAuth, takeLocalMagicLink }, { runtimeEnv }] =
    await Promise.all([import("@api/auth"), import("@api/env")]);
  if (!isLocalAuth(runtimeEnv())) return notFound();
  const link = takeLocalMagicLink(email);
  return link
    ? Response.json({ link }, { headers: { "Cache-Control": "no-store" } })
    : notFound();
};

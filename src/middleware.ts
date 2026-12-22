import { defineMiddleware } from "astro:middleware";
import { readAccountHint } from "@lib/account-hint";
import { signInHref } from "@lib/app-paths";

type AuthModule = typeof import("@api/auth");

export const onRequest = defineMiddleware(async (context, next) => {
  context.locals.user = null;
  context.locals.session = null;
  const { pathname } = context.url;
  if (context.isPrerendered || pathname.startsWith("/api/")) return next();
  const { authInstance } = await import("@lib/auth-instance");
  const { auth, instance, origin } = await authInstance();
  const { session, setCookies } = await auth.getSession(
    instance,
    context.request.headers,
  );
  const user = session?.user ?? null;
  if (session) {
    context.locals.user = session.user;
    context.locals.session = session.session;
  }
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!user)
      return auth.withSetCookies(
        new Response(null, {
          status: 302,
          headers: { Location: signInHref(pathname + context.url.search) },
        }),
        setCookies,
      );
    const { runtimeEnv } = await import("@api/env");
    const account = await runtimeEnv()
      .DB.prepare('SELECT role, banned FROM "user" WHERE id = ?')
      .bind(user.id)
      .first<{ role: string | null; banned: number | null }>();
    if (account?.role !== "admin" || account.banned)
      return auth.withSetCookies(
        new Response(null, { status: 404 }),
        setCookies,
      );
  }
  let response = await next();
  if (pathname.startsWith("/_server-islands/")) {
    response = new Response(response.body, response);
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.append("Vary", "Cookie");
  }
  return auth.withSetCookies(response, [
    ...setCookies,
    ...(await hintFix(auth, user, context.request, origin, setCookies)),
  ]);
});

async function hintFix(
  auth: AuthModule,
  user: import("@api/auth").HintUser | null,
  request: Request,
  origin: string,
  written: string[],
): Promise<string[]> {
  if (written.some((c) => c.startsWith(`${auth.ACCOUNT_HINT}=`))) return [];
  const hint = readAccountHint(request.headers.get("cookie") ?? "");
  if (!user)
    return hint
      ? [auth.accountHintCookie(null, origin.startsWith("https:"))]
      : [];
  let admin = auth.hintAdmin(user);
  // La caché de sesión puede traer un rol viejo: ante la duda, manda la base.
  if (hint?.id === user.id && hint.admin !== admin) {
    const { runtimeEnv } = await import("@api/env");
    admin = await auth.isAdmin(runtimeEnv().DB, user.id);
  }
  if (hint?.id === user.id && hint.admin === admin) return [];
  return [
    auth.accountHintCookie(
      { ...user, role: admin ? "admin" : null, banned: null },
      origin.startsWith("https:"),
    ),
  ];
}

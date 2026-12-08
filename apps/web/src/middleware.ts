import { defineMiddleware } from "astro:middleware";
import { isAccountPage, signInHref } from "@lib/app-paths";
import { readAccountHint } from "@lib/account-hint";

type AuthModule = typeof import("@api/auth");
type Auth = ReturnType<AuthModule["createAuth"]>;

const auths = new Map<string, Auth>();

export const onRequest = defineMiddleware(async (context, next) => {
  context.locals.user = null;
  context.locals.session = null;
  const { pathname, search } = context.url;
  if (
    context.isPrerendered ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/practica/")
  )
    return next();
  const [auth, { runtimeEnv }] = await Promise.all([
    import("@api/auth"),
    import("@api/env"),
  ]);
  const e = runtimeEnv();
  const origin = auth.authOrigin(e, context.request.url);
  let instance = auths.get(origin);
  if (!instance) {
    instance = auth.createAuth(
      e,
      e.DB as unknown as Parameters<AuthModule["createAuth"]>[1],
      origin,
    );
    auths.set(origin, instance);
  }
  const { session, setCookies } = await auth.getSession(
    instance,
    context.request.headers,
  );
  const user = session?.user ?? null;
  if (session) {
    context.locals.user = session.user;
    context.locals.session = session.session;
  } else if (isAccountPage(pathname)) {
    return auth.withSetCookies(
      new Response(null, {
        status: 302,
        headers: { Location: signInHref(pathname + search) },
      }),
      [
        ...setCookies,
        ...hintFix(auth, null, context.request, origin, setCookies),
      ],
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
    ...hintFix(auth, user, context.request, origin, setCookies),
  ]);
});

function hintFix(
  auth: AuthModule,
  user: { id: string; name?: string | null; email: string } | null,
  request: Request,
  origin: string,
  written: string[],
): string[] {
  if (written.some((c) => c.startsWith(`${auth.ACCOUNT_HINT}=`))) return [];
  const hint = readAccountHint(request.headers.get("cookie") ?? "");
  if (user ? hint?.id === user.id : !hint) return [];
  return [auth.accountHintCookie(user, origin.startsWith("https:"))];
}

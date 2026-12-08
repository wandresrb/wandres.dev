import { betterAuth, type BetterAuthOptions } from "better-auth";
import { createAuthMiddleware } from "better-auth/api";
import { captcha, jwt, magicLink } from "better-auth/plugins";
import { oauthProvider } from "@better-auth/oauth-provider";
import { magicLinkMessage, type EmailBinding } from "./email";

export interface AuthEnv {
  BETTER_AUTH_URL?: string;
  BETTER_AUTH_PREVIEW_HOST_SUFFIX?: string;
  WEB_PREVIEW_HOST_SUFFIX?: string;
  BETTER_AUTH_SECRET: string;
  NATIVE_CLIENT_ID: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  GITLAB_CLIENT_ID: string;
  GITLAB_CLIENT_SECRET: string;
  TURNSTILE_SECRET_KEY: string;
  EMAIL?: EmailBinding;
  EMAIL_FROM?: string;
}

const MAGIC_LINK_MINUTES = 10;

export function isLocalAuth(e: AuthEnv): boolean {
  return /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(
    e.BETTER_AUTH_URL ?? "",
  );
}

const localMagicLinks = new Map<string, string>();

export function takeLocalMagicLink(email: string): string | undefined {
  const key = email.toLowerCase();
  const link = localMagicLinks.get(key);
  localMagicLinks.delete(key);
  return link;
}
const SESSION_DAYS = 7;

export const ACCOUNT_HINT = "wd_account";

export interface HintUser {
  id: string;
  name?: string | null;
  email: string;
}

export const accountHint = (user: HintUser) =>
  encodeURIComponent(
    JSON.stringify({ i: user.id, n: user.name || user.email, e: user.email }),
  );

export function accountHintCookie(user: HintUser | null, secure: boolean) {
  const value = user ? accountHint(user) : "";
  const maxAge = user ? SESSION_DAYS * 24 * 60 * 60 : 0;
  return `${ACCOUNT_HINT}=${value}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export function cookieChange(
  setCookies: string[],
  name: string,
): "set" | "expired" | undefined {
  let change: "set" | "expired" | undefined;
  for (const entry of setCookies) {
    if (!entry.startsWith(`${name}=`)) continue;
    const expired =
      entry.startsWith(`${name}=;`) || /;\s*max-age=0(?:;|$)/i.test(entry);
    change = expired ? "expired" : "set";
  }
  return change;
}
export function authOrigin(e: AuthEnv, requestUrl: string): string {
  if (e.BETTER_AUTH_URL) return e.BETTER_AUTH_URL;
  const url = new URL(requestUrl);
  const suffix = e.BETTER_AUTH_PREVIEW_HOST_SUFFIX;
  if (suffix && url.protocol === "https:" && url.hostname.endsWith(suffix))
    return url.origin;
  throw new Error(
    "auth origin: set BETTER_AUTH_URL or a matching preview host",
  );
}
export function webOrigin(e: AuthEnv, apiOrigin: string): string {
  const url = new URL(apiOrigin);
  const suffix = e.BETTER_AUTH_PREVIEW_HOST_SUFFIX;
  const web = e.WEB_PREVIEW_HOST_SUFFIX;
  if (e.BETTER_AUTH_URL || !suffix || !web || !url.hostname.endsWith(suffix))
    return apiOrigin;
  url.hostname = url.hostname.slice(0, -suffix.length) + web;
  return url.origin;
}
export function isPreviewWebOrigin(
  e: AuthEnv,
  apiOrigin: string,
  from: string | null,
): from is string {
  const web = e.WEB_PREVIEW_HOST_SUFFIX;
  if (!from || !web || webOrigin(e, apiOrigin) === apiOrigin) return false;
  let url: URL;
  try {
    url = new URL(from);
  } catch {
    return false;
  }
  const label = url.hostname.slice(0, -web.length);
  return (
    url.protocol === "https:" &&
    url.origin === from &&
    url.hostname.endsWith(web) &&
    /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)
  );
}
export function authOptions(
  e: AuthEnv,
  database: BetterAuthOptions["database"],
  origin: string,
) {
  const resource = origin + "/api";
  const web = webOrigin(e, origin);
  return {
    appName: "wandres",
    baseURL: origin,
    secret: e.BETTER_AUTH_SECRET,
    database,
    trustedOrigins: [
      ...new Set([origin, web]),
      ...(web === origin || !e.WEB_PREVIEW_HOST_SUFFIX
        ? []
        : [`https://*${e.WEB_PREVIEW_HOST_SUFFIX}`]),
    ],
    emailAndPassword: { enabled: false },
    session: {
      expiresIn: SESSION_DAYS * 24 * 60 * 60,
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    hooks: {
      after: createAuthMiddleware(async (ctx) => {
        const headers = ctx.context.responseHeaders;
        if (!headers) return;
        const change = cookieChange(
          headers.getSetCookie(),
          ctx.context.authCookies.sessionToken.name,
        );
        if (!change) return;
        const user =
          change === "set"
            ? (ctx.context.newSession ?? ctx.context.session)?.user
            : undefined;
        headers.append(
          "set-cookie",
          accountHintCookie(user ?? null, origin.startsWith("https:")),
        );
      }),
    },
    account: {
      accountLinking: {
        enabled: true,
        trustedProviders: ["github", "gitlab"],
        requireLocalEmailVerified: false,
      },
    },
    socialProviders: {
      github: {
        clientId: e.GITHUB_CLIENT_ID,
        clientSecret: e.GITHUB_CLIENT_SECRET,
      },
      gitlab: {
        clientId: e.GITLAB_CLIENT_ID,
        clientSecret: e.GITLAB_CLIENT_SECRET,
      },
    },
    disabledPaths: ["/token", "/oauth2/register", "/oauth2/create-client"],
    plugins: [
      captcha({
        provider: "cloudflare-turnstile",
        secretKey: e.TURNSTILE_SECRET_KEY,
        endpoints: ["/sign-in/magic-link"],
      }),
      magicLink({
        expiresIn: MAGIC_LINK_MINUTES * 60,
        storeToken: "hashed",
        sendMagicLink: async ({ email, url }) => {
          if (!e.EMAIL || !e.EMAIL_FROM)
            throw new Error("magic link: EMAIL binding or EMAIL_FROM missing");
          if (isLocalAuth(e)) localMagicLinks.set(email.toLowerCase(), url);
          await e.EMAIL.send({
            ...magicLinkMessage(email, url, MAGIC_LINK_MINUTES),
            from: { email: e.EMAIL_FROM, name: "wandres.dev" },
          });
        },
      }),
      jwt(),
      oauthProvider({
        loginPage: `${web}/sign-in`,
        consentPage: `${web}/consent`,
        scopes: [
          "openid",
          "profile",
          "email",
          "offline_access",
          "progress:read",
          "progress:write",
          "checker:read",
          "review:read",
          "review:write",
          "github:token",
        ],
        resources: [
          {
            identifier: resource,
            allowedScopes: [
              "progress:read",
              "progress:write",
              "checker:read",
              "review:read",
              "review:write",
              "github:token",
            ],
            accessTokenTtl: 900,
          },
        ],
        clientRegistrationDefaultResources: [resource],
        cachedTrustedClients: new Set([e.NATIVE_CLIENT_ID]),
        clientPrivileges: () => false,
        resourcePrivileges: () => false,
      }),
    ],
  } satisfies BetterAuthOptions;
}
export const createAuth = (
  e: AuthEnv,
  db: BetterAuthOptions["database"],
  origin: string,
) => betterAuth(authOptions(e, db, origin));

export async function getSession(
  auth: ReturnType<typeof createAuth>,
  headers: Headers,
) {
  const { headers: written, response } = await auth.api.getSession({
    headers,
    returnHeaders: true,
  });
  return { session: response, setCookies: written?.getSetCookie() ?? [] };
}

export function withSetCookies(response: Response, setCookies: string[]) {
  if (!setCookies.length || response.status === 101) return response;
  let out = response;
  try {
    for (const c of setCookies) out.headers.append("set-cookie", c);
  } catch {
    out = new Response(response.body, response);
    for (const c of setCookies) out.headers.append("set-cookie", c);
  }
  return out;
}

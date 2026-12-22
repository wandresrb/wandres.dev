import { betterAuth, type BetterAuthOptions } from "better-auth";
import { createAuthMiddleware } from "better-auth/api";
import { admin, captcha, jwt, magicLink } from "better-auth/plugins";
import { oauthProvider } from "@better-auth/oauth-provider";
import { magicLinkMessage, type EmailBinding } from "./email";
import { currentRequestUrl } from "./request-url";

export interface AuthEnv {
  BETTER_AUTH_URL?: string;
  BETTER_AUTH_SECRET: string;
  NATIVE_CLIENT_ID: string;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  GITLAB_CLIENT_ID: string;
  GITLAB_CLIENT_SECRET: string;
  TURNSTILE_SECRET_KEY: string;
  EMAIL?: EmailBinding;
  EMAIL_FROM?: string;
  /** En un Preview: sufijo del host de los Previews del Worker. */
  PREVIEW_HOST_SUFFIX?: string;
  /** Cuenta que queda admin al iniciar sesión, si su correo está verificado. */
  ADMIN_EMAIL?: string;
}

const MAGIC_LINK_MINUTES = 10;

export const MCP_SCOPES = ["structure:read", "structure:write"] as const;

export const mcpResource = (origin: string) => `${origin}/api/mcp`;

interface RoleLookup {
  prepare(sql: string): {
    bind(...values: unknown[]): {
      first<T>(): Promise<T | null>;
    };
  };
}

async function isAdmin(database: unknown, userId: string | undefined) {
  if (!userId) return false;
  const row = await (database as RoleLookup)
    .prepare('SELECT role, banned FROM "user" WHERE id = ?')
    .bind(userId)
    .first<{ role: string | null; banned: number | null }>();
  return row?.role === "admin" && !row.banned;
}

export function isAdminEmail(
  adminEmail: string | undefined,
  email: string | null | undefined,
  emailVerified: boolean | null | undefined,
): boolean {
  const admin = adminEmail?.trim().toLowerCase();
  return (
    !!admin && emailVerified === true && email?.trim().toLowerCase() === admin
  );
}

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
  role?: string | null | undefined;
  banned?: boolean | null | undefined;
}

/** Solo para la interfaz (el menú); /admin lo protege el middleware. */
export const hintAdmin = (user: HintUser) =>
  user.role === "admin" && !user.banned;

export const accountHint = (user: HintUser) =>
  encodeURIComponent(
    JSON.stringify({
      i: user.id,
      n: user.name || user.email,
      e: user.email,
      ...(hintAdmin(user) ? { a: 1 } : {}),
    }),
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
/** Origen del Preview que atiende la petición (cada rama tiene su URL). */
export function previewOrigin(
  suffix: string | undefined,
  url: string | undefined,
): string | undefined {
  if (!suffix || !url) return undefined;
  const { protocol, hostname, origin } = new URL(url);
  const name = hostname.slice(0, -suffix.length);
  return protocol === "https:" &&
    hostname.endsWith(suffix) &&
    /^[a-z0-9-]+$/.test(name)
    ? origin
    : undefined;
}
export function authOrigin(e: AuthEnv): string {
  const preview = previewOrigin(e.PREVIEW_HOST_SUFFIX, currentRequestUrl());
  if (preview) return preview;
  if (e.BETTER_AUTH_URL) return e.BETTER_AUTH_URL;
  throw new Error("auth origin: set BETTER_AUTH_URL");
}
export function authOptions(
  e: AuthEnv,
  database: BetterAuthOptions["database"],
  origin: string,
) {
  const resource = origin + "/api";
  return {
    appName: "wandres",
    baseURL: origin,
    secret: e.BETTER_AUTH_SECRET,
    database,
    trustedOrigins: [origin],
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
    databaseHooks: {
      user: {
        create: {
          // Cuenta nueva con ADMIN_EMAIL: nace admin.
          before: async (user) =>
            isAdminEmail(e.ADMIN_EMAIL, user.email, user.emailVerified)
              ? { data: { ...user, role: "admin" } }
              : undefined,
        },
      },
      session: {
        create: {
          // ADMIN_EMAIL es el primer admin de cada entorno: al iniciar sesión
          // (cuenta nueva o existente) su rol pasa a admin.
          after: async (session, ctx) => {
            if (!e.ADMIN_EMAIL || !ctx) return;
            const adapter = ctx.context.internalAdapter;
            const user = await adapter.findUserById(session.userId);
            if (
              user &&
              (user as { role?: string | null }).role !== "admin" &&
              isAdminEmail(e.ADMIN_EMAIL, user.email, user.emailVerified)
            )
              await adapter.updateUser(user.id, { role: "admin" });
          },
        },
      },
    },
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
      admin(),
      oauthProvider({
        loginPage: `${origin}/sign-in`,
        consentPage: `${origin}/consent`,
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
          ...MCP_SCOPES,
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
          {
            identifier: mcpResource(origin),
            name: "MCP de wandres.dev",
            allowedScopes: [...MCP_SCOPES],
            accessTokenTtl: 900,
          },
        ],
        clientRegistrationDefaultResources: [resource],
        cachedTrustedClients: new Set([e.NATIVE_CLIENT_ID]),
        clientPrivileges: ({ session }) => isAdmin(database, session?.userId),
        resourcePrivileges: ({ session }) =>
          isAdmin(database, session?.userId),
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

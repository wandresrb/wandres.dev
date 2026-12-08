/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
}

type AuthSession = NonNullable<
  Awaited<ReturnType<typeof import("@api/auth").getSession>>["session"]
>;

declare namespace App {
  interface Locals {
    user: AuthSession["user"] | null;
    session: AuthSession["session"] | null;
    tema?: import("./lib/study/tema-model").TemaArmado;
  }
}

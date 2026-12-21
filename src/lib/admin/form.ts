import { APIError } from "better-auth/api";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const MESSAGES = {
  missing: "Faltan campos obligatorios.",
  slug: "El slug solo admite minúsculas, números y guiones.",
  duplicate: "Ya existe uno con ese slug.",
  referenced: "No se puede borrar: tiene contenido adentro.",
  invalid: "Algún valor no es válido.",
  cycle: "Ese requisito cierra un ciclo: la ruta terminaría requiriéndose a sí misma.",
  required: "No se puede borrar: otras rutas la requieren. Quítala de sus requisitos primero.",
  self: "No puedes cambiar tu propia cuenta desde aquí.",
  unknown: "No se pudo guardar.",
} as const;

export type FormErrorCode = keyof typeof MESSAGES;

export class FormError extends Error {
  constructor(readonly code: FormErrorCode) {
    super(code);
  }
}

export function errorMessage(code: string | null): string | null {
  if (!code) return null;
  return code in MESSAGES ? MESSAGES[code as FormErrorCode] : MESSAGES.unknown;
}

export class Fields {
  constructor(private readonly data: FormData) {}

  optional(name: string): string | null {
    const value = this.data.get(name);
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    return trimmed === "" ? null : trimmed;
  }

  all(name: string): string[] {
    return this.data
      .getAll(name)
      .filter((v): v is string => typeof v === "string")
      .map((v) => v.trim())
      .filter((v) => v !== "");
  }

  text(name: string): string {
    const value = this.optional(name);
    if (value === null) throw new FormError("missing");
    return value;
  }

  slug(name: string): string {
    const value = this.text(name);
    if (!SLUG.test(value)) throw new FormError("slug");
    return value;
  }

  oneOf<const T extends string>(name: string, values: readonly T[]): T {
    const value = this.text(name);
    if (!(values as readonly string[]).includes(value))
      throw new FormError("invalid");
    return value as T;
  }

  optionalOneOf<const T extends string>(
    name: string,
    values: readonly T[],
  ): T | null {
    return this.optional(name) === null ? null : this.oneOf(name, values);
  }
}

function postgresCode(error: unknown): string | undefined {
  let current: unknown = error;
  while (current && typeof current === "object") {
    const code = (current as { code?: unknown }).code;
    if (typeof code === "string" && /^[0-9A-Z]{5}$/.test(code)) return code;
    current = (current as { cause?: unknown }).cause;
  }
  return undefined;
}

export function errorCode(error: unknown): FormErrorCode {
  if (error instanceof FormError) return error.code;
  if (error instanceof APIError) return "unknown";
  const code = postgresCode(error);
  if (code === "23505") return "duplicate";
  if (code === "23503") return "referenced";
  if (code === "23514" || code === "22P02" || code === "23502")
    return "invalid";
  throw error;
}

export async function handlePost(
  request: Request,
  url: URL,
  action: (fields: Fields, intent: string) => Promise<string | void>,
): Promise<Response> {
  const fields = new Fields(await request.formData());
  try {
    const next = await action(fields, fields.text("intent"));
    return Response.redirect(new URL(next ?? url.pathname, url), 303);
  } catch (error) {
    const target = new URL(url.pathname, url);
    target.searchParams.set("error", errorCode(error));
    return Response.redirect(target, 303);
  }
}

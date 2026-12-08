import { expect, test } from "bun:test";
import {
  bearerVerificationFailure,
  verifyDesktopBearer,
} from "../src/api/bearer-verification";
import type { createAuth } from "../src/api/auth";

test("verifica el bearer con JWKS local y exige audiencia y scope", async () => {
  const pair = await crypto.subtle.generateKey("Ed25519", true, [
    "sign",
    "verify",
  ]);
  const publicKey = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const jwks = { keys: [{ ...publicKey, kid: "test-key", alg: "EdDSA" }] };
  const auth = {
    api: { getJwks: async () => jwks },
  } as unknown as ReturnType<typeof createAuth>;
  const encode = (value: unknown) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  const issue = async (
    scope: string,
    audience = "http://localhost:4321/api",
  ) => {
    const input = `${encode({ alg: "EdDSA", kid: "test-key" })}.${encode({
      iss: "http://localhost:4321/api/auth",
      aud: audience,
      sub: "student-1",
      scope,
      exp: Math.floor(Date.now() / 1000) + 60,
    })}`;
    const signature = await crypto.subtle.sign(
      "Ed25519",
      pair.privateKey,
      new TextEncoder().encode(input),
    );
    return `${input}.${Buffer.from(signature).toString("base64url")}`;
  };

  expect(
    await verifyDesktopBearer(
      auth,
      await issue("progress:read progress:write"),
      "http://localhost:4321",
      "progress:write",
    ),
  ).toBe("student-1");
  const missingScope = await verifyDesktopBearer(
    auth,
    await issue("progress:read"),
    "http://localhost:4321",
    "progress:write",
  ).catch((error: unknown) => error);
  expect(missingScope).toMatchObject({ status: "FORBIDDEN" });
  const wrongAudience = await verifyDesktopBearer(
    auth,
    await issue("progress:write", "http://other.example/api"),
    "http://localhost:4321",
    "progress:write",
  ).catch((error: unknown) => error);
  expect(wrongAudience).toMatchObject({ status: "UNAUTHORIZED" });
});

test("distingue rechazo de token, permisos y fallo del verificador", async () => {
  const cases = [
    [{ status: "UNAUTHORIZED" }, 401, "invalid_token"],
    [{ status: "FORBIDDEN" }, 403, "insufficient_scope"],
    [new Error("JWKS unavailable"), 503, "token_verification_unavailable"],
  ] as const;
  for (const [error, status, code] of cases) {
    const response = bearerVerificationFailure(error);
    expect(response.status).toBe(status);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ error: code });
  }
});

test("un token de client_credentials nunca pasa como usuario", async () => {
  const pair = await crypto.subtle.generateKey("Ed25519", true, [
    "sign",
    "verify",
  ]);
  const publicKey = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const auth = {
    api: {
      getJwks: async () => ({
        keys: [{ ...publicKey, kid: "k", alg: "EdDSA" }],
      }),
    },
  } as unknown as ReturnType<typeof createAuth>;
  const encode = (value: unknown) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  const issue = async (claims: Record<string, unknown>) => {
    const input = `${encode({ alg: "EdDSA", kid: "k" })}.${encode({
      iss: "http://localhost:4321/api/auth",
      aud: "http://localhost:4321/api",
      exp: Math.floor(Date.now() / 1000) + 60,
      ...claims,
    })}`;
    const signature = await crypto.subtle.sign(
      "Ed25519",
      pair.privateKey,
      new TextEncoder().encode(input),
    );
    return `${input}.${Buffer.from(signature).toString("base64url")}`;
  };
  const origin = "http://localhost:4321";
  const machine = await issue({
    sub: "some-client",
    client_id: "some-client",
    scope: "progress:read",
  });
  expect(
    await verifyDesktopBearer(auth, machine, origin, "progress:read").catch(
      (error: unknown) => error,
    ),
  ).toMatchObject({ status: "UNAUTHORIZED" });
  const user = await issue({
    sub: "student-1",
    client_id: "wandres-desktop",
    scope: "progress:read",
  });
  expect(await verifyDesktopBearer(auth, user, origin, "progress:read")).toBe(
    "student-1",
  );
});

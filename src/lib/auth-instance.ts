type AuthModule = typeof import("@api/auth");
export type Auth = ReturnType<AuthModule["createAuth"]>;

const auths = new Map<string, Auth>();

export async function authInstance() {
  const [auth, { runtimeEnv }] = await Promise.all([
    import("@api/auth"),
    import("@api/env"),
  ]);
  const e = runtimeEnv();
  const origin = auth.authOrigin(e);
  let instance = auths.get(origin);
  if (!instance) {
    instance = auth.createAuth(
      e,
      e.DB as unknown as Parameters<AuthModule["createAuth"]>[1],
      origin,
    );
    auths.set(origin, instance);
  }
  return { auth, instance, origin };
}

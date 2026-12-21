async function avisar(env: Env, orgId: string, evento: unknown): Promise<void> {
  const id = env.SALA_ORG.idFromName(`org:${orgId}`);
  await env.SALA_ORG.get(id).fetch("https://interno/emitir", {
    method: "POST",
    body: JSON.stringify(evento),
  });
}

async function todasLasClaves(env: Env, prefijo: string): Promise<string[]> {
  const claves: string[] = [];
  let cursor: string | undefined;
  do {
    const pagina = await env.MI_KV.list({ prefix: prefijo, cursor });
    for (const k of pagina.keys) claves.push(k.name);
    cursor = pagina.list_complete ? undefined : pagina.cursor;
  } while (cursor);
  return claves;
}

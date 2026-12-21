async function inferir(env: Env, modelo: string, entradas: object, intentos = 3) {
  for (let i = 0; i < intentos; i++) {
    try {
      return await env.AI.run(modelo, entradas);
    } catch (error) {
      const esRitmo = String(error).includes("429");
      if (!esRitmo || i === intentos - 1) throw error;
      const espera = 2 ** i * 250 + Math.random() * 200;
      await new Promise((r) => setTimeout(r, espera));
    }
  }
}

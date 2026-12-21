type Caso = { pregunta: string; idEsperado: string };

export async function coberturaEnK(env: Env, casos: Caso[], k: number): Promise<number> {
  let aciertos = 0;
  for (const caso of casos) {
    const { data } = await env.AI.run("@cf/baai/bge-base-en-v1.5", { text: [caso.pregunta] });
    const res = await env.INDICE.query(data[0], { topK: k });
    if (res.matches.some((m) => m.id === caso.idEsperado)) aciertos++;
  }
  return aciertos / casos.length;                  // el techo de tu sistema, en un numero
}

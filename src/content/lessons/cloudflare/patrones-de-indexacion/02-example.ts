// lo que se embebe lleva contexto; lo que se guarda y se muestra es el texto limpio
const paraEmbeber = `${documento.titulo} — ${seccion}\n\n${texto}`;
const { data } = await env.AI.run("@cf/google/embeddinggemma-300m", {
  text: [paraEmbeber],
});

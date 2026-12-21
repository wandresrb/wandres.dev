// recall en k sobre un conjunto de referencia, en una docena de lineas
let aciertos = 0;
for (const caso of referencia) {
  const { data } = await env.AI.run(MODELO, { text: [caso.pregunta] });
  const { matches } = await env.VECTORIZE.query(data[0], { topK: 5 });
  const ids = matches.map((m) => m.id);
  if (caso.esperados.some((id) => ids.includes(id))) aciertos++;
}
const recall = aciertos / referencia.length;

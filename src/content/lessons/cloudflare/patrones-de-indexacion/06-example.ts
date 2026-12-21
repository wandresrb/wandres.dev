// 1. reescribir los fragmentos vigentes
await env.VECTORIZE.upsert(vectores);

// 2. eliminar la cola que quedo huerfana tras acortarse el documento
const sobrantes = [];
for (let i = fragmentos.length; i < conteoAnterior; i++) {
  sobrantes.push(`${documento.id}#${String(i).padStart(4, "0")}`);
}
if (sobrantes.length) await env.VECTORIZE.deleteByIds(sobrantes);

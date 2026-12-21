// la escritura devuelve una mutacion, no un resultado consultable aun
const { mutationId } = await env.VECTORIZE.upsert(vectores);

// describe informa hasta que mutacion se ha procesado el indice
const estado = await env.VECTORIZE.describe();

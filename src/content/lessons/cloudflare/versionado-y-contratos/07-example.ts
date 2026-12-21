// CONSUMIDOR tolerante: pide solo lo que necesita
const { nombre, precio } = await env.CATALOGO.ficha("sku-42");
// Si el productor agrega 'stock' u otros campos, este consumidor ni se entera.

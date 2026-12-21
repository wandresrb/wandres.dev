// La granularidad del nombre es la decision de arquitectura, no un detalle de sintaxis.
const porTienda = env.STOCK.idFromName(tiendaId);            // serializa toda la tienda
const porProducto = env.STOCK.idFromName(`${tiendaId}:${sku}`); // serializa solo lo que compite
const stub = env.STOCK.get(porProducto);
await stub.reservar(unidades);

// Este dato bloquea el shell: el HTML no sale hasta que resuelve
const producto = createAsync(() => getProducto(id), { deferStream: true });

// Este no lleva deferStream: el servidor streamea su Suspense sin esperarlo
const resenas = createAsync(() => getResenas(id));

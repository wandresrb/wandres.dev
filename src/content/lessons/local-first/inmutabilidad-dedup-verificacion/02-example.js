// Actualizar no existe: lo que hay es crear una version nueva
const v1 = await guardar(almacen, texto('borrador inicial'));
const v2 = await guardar(almacen, texto('borrador revisado'));

// v1 sigue disponible, intacto y con su nombre original
console.log(v1 !== v2);              // true, siempre
console.log(await leer(almacen, v1)); // borrador inicial, para siempre

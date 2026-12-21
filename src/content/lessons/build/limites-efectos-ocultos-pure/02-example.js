// El bundler no sabe si crearWidget tiene efectos, asi que conserva la llamada
const w = crearWidget()   // w no se usa, pero la llamada se mantiene

// Efecto oculto tras un getter: leer la propiedad ejecuta codigo
const valor = config.plugins   // si plugins es un getter con efectos, no se poda

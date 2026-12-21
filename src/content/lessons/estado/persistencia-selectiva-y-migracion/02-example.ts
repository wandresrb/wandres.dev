// Lista blanca: solo lo que el usuario esperaria reencontrar.
const persistir = (estado: Estado) => ({
  tema: estado.tema,
  idioma: estado.idioma,
  borrador: estado.borrador,
  // NO: token, usuario.datosSensibles, cacheServidor, totalesDerivados
})

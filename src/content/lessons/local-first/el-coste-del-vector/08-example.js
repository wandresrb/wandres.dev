// Constante: identidades cortas mediante un registro compartido
// El vector viaja como enteros pequenos y el registro se sincroniza aparte
function comprimir(vv, registro) {
  const salida = [];
  for (const [uuid, n] of Object.entries(vv)) {
    salida.push(registro.indice(uuid), n); // dos enteros por entrada
  }
  return salida; // ordenar por indice permite ademas codificar diferencias
}

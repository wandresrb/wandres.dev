// C++ (conceptual): el move ejecuta un cuerpo que puede reapuntar el campo
//   Autoref(Autoref&& otro) { dato = otro.dato; puntero = &dato; }  // se arregla
//
// Rust: el move es un memcpy y punto; no hay cuerpo donde arreglar nada
//   let movido = autoref;   // `puntero` se copia tal cual; nadie lo reapunta

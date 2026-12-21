async fn una_funcion() -> u32 { 42 }   // 1) una async fn devuelve un future
let un_bloque = async { 40 + 2 };      // 2) un bloque async: igual de perezoso
// 3) implementar Future a mano para un tipo propio (leccion 5 de este nivel)

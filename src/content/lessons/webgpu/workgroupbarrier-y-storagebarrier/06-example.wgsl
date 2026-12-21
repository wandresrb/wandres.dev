// BIEN: los limites son constantes del modulo.
for (var s: u32 = TAM / 2u; s > 0u; s >>= 1u) {
  if (li < s) { parcial[li] += parcial[li + s]; }
  workgroupBarrier();          // fuera del if, dentro del for uniforme
}

// MAL: cada invocacion itera un numero distinto de veces.
for (var k: u32 = 0u; k < vecinos[gid.x]; k = k + 1u) {
  acumular(k);
  workgroupBarrier();          // indefinido
}

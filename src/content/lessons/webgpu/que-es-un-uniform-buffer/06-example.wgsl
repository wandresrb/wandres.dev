// Rápido: todas las invocaciones leen lo mismo.
let vp = camara.viewProj;

// Potencialmente lento: el índice diverge entre invocaciones.
for (var i = 0u; i < numLuces; i = i + 1u) {
  acumulado = acumulado + evaluar(luces[i]);   // i es uniforme aquí, va bien
}

// Lento de verdad: el índice depende del fragmento.
let l = luces[u32(entrada.idMaterial)];        // diverge

for (let k = 2; k <= n; k <<= 1) {          // etapa
  for (let j = k >> 1; j > 0; j >>= 1) {    // paso
    unPaso(j, k);                            // n/2 comparadores independientes
  }
}

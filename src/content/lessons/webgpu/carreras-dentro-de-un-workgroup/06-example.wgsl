// MAL: lectura, suma y escritura no son indivisibles.
histograma[bucket] = histograma[bucket] + 1u;

// BIEN
atomicAdd(&histograma[bucket], 1u);

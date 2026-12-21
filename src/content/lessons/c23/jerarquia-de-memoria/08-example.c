/* Recorrido indexado: el prefetcher no ve el patron, pero tu si.
   La distancia de precarga se ajusta empiricamente, no se deduce. */
for (size_t i = 0; i < n; i++) {
    __builtin_prefetch(&tabla[idx[i + 24]], 0, 1);  /* lectura, localidad media */
    acumulador += tabla[idx[i]];
}

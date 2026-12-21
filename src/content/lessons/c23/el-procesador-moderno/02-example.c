/* Cadena unica: cada suma espera a la anterior. El bucle avanza a la
   velocidad de la LATENCIA del sumador, no de su rendimiento. */
double s = 0;
for (size_t i = 0; i < n; i++) s += v[i];

/* Cuatro cadenas independientes: el planificador las solapa y el bucle
   avanza a la velocidad del RENDIMIENTO del sumador. */
double s0 = 0, s1 = 0, s2 = 0, s3 = 0;
for (size_t i = 0; i + 4 <= n; i += 4) {
    s0 += v[i]; s1 += v[i + 1]; s2 += v[i + 2]; s3 += v[i + 3];
}
double s = (s0 + s2) + (s1 + s3);

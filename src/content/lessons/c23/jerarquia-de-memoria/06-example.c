#define T 64   /* tres bloques de T por T floats deben caber holgados en L2 */

for (size_t ii = 0; ii < N; ii += T)
  for (size_t kk = 0; kk < N; kk += T)
    for (size_t jj = 0; jj < N; jj += T)
      for (size_t i = ii; i < ii + T; i++)
        for (size_t k = kk; k < kk + T; k++) {
            const float a = A[i * N + k];        /* invariante del bucle interno */
            for (size_t j = jj; j < jj + T; j++)
                C[i * N + j] += a * B[k * N + j]; /* B recorrida por filas */
        }

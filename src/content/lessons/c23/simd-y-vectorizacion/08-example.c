#include <immintrin.h>
#include <stddef.h>

/* Producto escalar con AVX2 y FMA: cuatro acumuladores para ocultar
   la latencia de la instruccion de multiplicacion y suma fundida. */
float dot_avx2(const float *a, const float *b, size_t n) {
    __m256 s0 = _mm256_setzero_ps(), s1 = _mm256_setzero_ps();
    size_t i = 0;
    for (; i + 16 <= n; i += 16) {
        s0 = _mm256_fmadd_ps(_mm256_loadu_ps(a + i),      _mm256_loadu_ps(b + i),      s0);
        s1 = _mm256_fmadd_ps(_mm256_loadu_ps(a + i + 8),  _mm256_loadu_ps(b + i + 8),  s1);
    }
    __m256 s = _mm256_add_ps(s0, s1);
    float t[8];
    _mm256_storeu_ps(t, s);
    float r = t[0] + t[1] + t[2] + t[3] + t[4] + t[5] + t[6] + t[7];
    for (; i < n; i++) r += a[i] * b[i];   /* cola escalar, siempre necesaria */
    return r;
}

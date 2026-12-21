#include <immintrin.h>
__m256 a = _mm256_loadu_ps(x);      // carga 8 floats
__m256 b = _mm256_loadu_ps(y);
__m256 c = _mm256_add_ps(a, b);     // los suma los 8 a la vez
_mm256_storeu_ps(z, c);

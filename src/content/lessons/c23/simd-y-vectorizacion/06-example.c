#include <stddef.h>

float suma(const float *restrict v, size_t n) {
    float s = 0.0f;
    #pragma omp simd reduction(+:s)     /* autoriza reasociar SOLO aqui */
    for (size_t i = 0; i < n; i++)
        s += v[i];
    return s;
}

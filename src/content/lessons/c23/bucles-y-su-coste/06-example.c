/* El compilador debe asumir que dst y src podrían solaparse:
   emite código escalar con recarga en cada iteración. */
void escalar(float *dst, const float *src, size_t n, float k)
{
    for (size_t i = 0; i < n; i++)
        dst[i] = src[i] * k;
}

/* restrict promete que no se solapan: vía libre a SIMD */
void vectorial(float *restrict dst, const float *restrict src,
               size_t n, float k)
{
    for (size_t i = 0; i < n; i++)
        dst[i] = src[i] * k;
}

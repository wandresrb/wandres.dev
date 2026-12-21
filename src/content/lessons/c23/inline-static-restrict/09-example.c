void sumar_vec(size_t n, float *dst, const float *a, const float *b) {
    for (size_t i = 0; i < n; i++)
        dst[i] = a[i] + b[i];
}

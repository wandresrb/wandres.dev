void sumar(int *restrict dst, const int *restrict a,
           const int *restrict b, size_t n) {
    for (size_t i = 0; i < n; i++) dst[i] = a[i] + b[i];
}

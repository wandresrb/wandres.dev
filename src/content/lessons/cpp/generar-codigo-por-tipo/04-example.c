int compara(const void *a, const void *b) {
    return *(const int *)a - *(const int *)b;
}
qsort(datos, n, sizeof(int), compara);

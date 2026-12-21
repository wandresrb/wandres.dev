static int cmp_int(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);     // NUNCA x - y: la resta puede desbordar
}

int v[] = { 5, 2, 9, 1 };
qsort(v, 4, sizeof v[0], cmp_int);

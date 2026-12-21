static int cmp_int(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);   // nunca restes: x - y puede desbordar
}

int v[] = { 5, 2, 9, 1 };
qsort(v, 4, sizeof v[0], cmp_int);

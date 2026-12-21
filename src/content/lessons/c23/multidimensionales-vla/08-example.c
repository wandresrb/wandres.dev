double *m = malloc(filas * cols * sizeof *m);   /* comprobar el desbordamiento antes */

static inline size_t idx(size_t i, size_t j, size_t cols) { return i * cols + j; }

m[idx(i, j, cols)] = 1.0;

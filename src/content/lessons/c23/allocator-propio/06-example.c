#define BINS_EXACTOS 64          // 16, 32, 48 ... 1024 bytes: un bin por talla
#define BINS_TOTAL   (BINS_EXACTOS + 32)

static BloqueLibre *bins[BINS_TOTAL];

static int indice_bin(size_t n) {
    if (n <= 1024) return (int)(n / ALINEACION);
    int orden = 63 - __builtin_clzll(n);       // floor de log2
    int idx = BINS_EXACTOS + orden - 10;
    return idx < BINS_TOTAL ? idx : BINS_TOTAL - 1;
}

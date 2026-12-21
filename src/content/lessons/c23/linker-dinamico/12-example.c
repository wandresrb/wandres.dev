static char emergencia[8192];
static size_t usado = 0;

static void *malloc_emergencia(size_t n) {
    n = (n + 15u) & ~(size_t)15u;          // alineacion generosa
    if (usado + n > sizeof emergencia) return NULL;
    void *p = emergencia + usado;
    usado += n;
    return p;
}

#define DESAL(p) ((uintptr_t)(p) & (sizeof(size_t) - 1))

void *memcpy(void *restrict s1, const void *restrict s2, size_t n)
{
    unsigned char *d = s1;
    const unsigned char *s = s2;

    while (n && DESAL(d)) { *d++ = *s++; n--; }   /* cabeza: alinea destino */
    if (!DESAL(s)) {                              /* cuerpo palabra a palabra */
        size_t *dw = (size_t *)d;
        const size_t *sw = (const size_t *)s;
        for (; n >= sizeof(size_t); n -= sizeof(size_t)) *dw++ = *sw++;
        d = (unsigned char *)dw; s = (const unsigned char *)sw;
    }
    while (n--) *d++ = *s++;                      /* cola */
    return s1;
}

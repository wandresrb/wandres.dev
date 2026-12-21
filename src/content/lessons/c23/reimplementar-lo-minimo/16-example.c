#define ONES  ((size_t)-1 / 255)                  /* 0x0101...01 */
#define HIGHS (ONES * 128)                        /* 0x8080...80 */
#define HASCERO(x) (((x) - ONES) & ~(x) & HIGHS)

size_t strlen(const char *s)
{
    const char *a = s;
    for (; DESAL(s); s++) if (!*s) return s - a;  /* alinea leyendo bytes */

    const size_t *w = (const size_t *)s;
    while (!HASCERO(*w)) w++;                     /* palabra a palabra */
    for (s = (const char *)w; *s; s++) { }        /* localiza el byte exacto */
    return s - a;
}

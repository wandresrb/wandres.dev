void *memmove(void *s1, const void *s2, size_t n)
{
    unsigned char *d = s1;
    const unsigned char *s = s2;

    if ((uintptr_t)d - (uintptr_t)s >= n)     /* no hay solape peligroso */
        return memcpy(s1, s2, n);

    d += n; s += n;                            /* copia descendente */
    while (n--) *--d = *--s;
    return s1;
}

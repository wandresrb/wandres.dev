size_t mi_strlen(const char *s) {
    const char *p = s;
    while (*p) p++;        /* recorre hasta el terminador */
    return (size_t)(p - s);
}

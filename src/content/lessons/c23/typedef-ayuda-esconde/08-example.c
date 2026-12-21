typedef int (*Comparador)(const void *, const void *);

void ordenar(void *base, size_t n, size_t tam, Comparador cmp);

/* Sin el alias, la misma firma seria: */
void ordenar_sin(void *base, size_t n, size_t tam,
                 int (*cmp)(const void *, const void *));

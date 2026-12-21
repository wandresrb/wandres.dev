static inline void liberar_p(void *p) { free(*(void **)p); }
#define AUTOFREE __attribute__((cleanup(liberar_p)))

int con_cleanup(void)
{
    AUTOFREE char *buf = malloc(4096);
    if (!buf)
        return -ENOMEM;
    /* se libera solo al salir, por cualquier return */
    return trabajo(buf);
}

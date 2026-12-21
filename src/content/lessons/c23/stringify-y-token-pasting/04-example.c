#define COMPRUEBA(cond)                                            \
    do {                                                           \
        if (!(cond)) {                                             \
            fprintf(stderr, "%s:%d: fallo la condicion: %s\n",     \
                    __FILE__, __LINE__, #cond);                    \
            abort();                                               \
        }                                                          \
    } while (0)

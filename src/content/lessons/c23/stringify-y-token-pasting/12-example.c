#define DECLARA_PILA(T, sufijo)                                  \
    typedef struct {                                             \
        T     *datos;                                            \
        size_t tam, cap;                                         \
    } Pila_##sufijo;                                             \
                                                                 \
    static inline void pila_##sufijo##_init(Pila_##sufijo *p) {  \
        p->datos = nullptr; p->tam = p->cap = 0;                 \
    }                                                            \
                                                                 \
    static inline bool pila_##sufijo##_push(Pila_##sufijo *p, T v)

DECLARA_PILA(int,    i);   /* Pila_i,  pila_i_init,  pila_i_push  */
DECLARA_PILA(double, d);   /* Pila_d,  pila_d_init,  pila_d_push  */

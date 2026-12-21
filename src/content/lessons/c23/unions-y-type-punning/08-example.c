typedef enum { VAL_ENTERO, VAL_REAL, VAL_TEXTO } ValorTipo;

typedef struct {
    ValorTipo tipo;
    union {                    // union anonima: se accede sin nombrarla
        long long entero;
        double    real;
        char     *texto;
    };
} Valor;

static Valor valor_entero(long long n) {
    return (Valor){.tipo = VAL_ENTERO, .entero = n};
}

static void imprimir(const Valor *v) {
    switch (v->tipo) {
        case VAL_ENTERO: printf("%lld\n", v->entero); break;
        case VAL_REAL:   printf("%g\n",   v->real);   break;
        case VAL_TEXTO:  printf("%s\n",   v->texto);  break;
    }
}

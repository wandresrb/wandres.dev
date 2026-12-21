typedef enum : unsigned char { N_NUM, N_VAR, N_BIN, N_ASIG } TipoNodo;

typedef struct Nodo Nodo;
struct Nodo {
    TipoNodo tipo;
    uint32_t linea;
    union {
        double valor;                                    // N_NUM
        struct { const char *nom; uint32_t largo; } var;  // N_VAR
        struct { Nodo *izq, *der; Tipo op; } bin;         // N_BIN y N_ASIG
    };
};

static int precedencia(Tipo t) {
    switch (t) {
        case T_MAS: case T_MENOS: return 1;
        case T_POR: case T_ENTRE: return 2;
        default:                  return 0;   // no es operador binario
    }
}

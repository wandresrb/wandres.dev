typedef struct { double num; const char *error; uint32_t linea; } Valor;

#define ES_ERROR(v)  ((v).error != nullptr)

static Valor evaluar(Nodo *n, Entorno *ent) {
    switch (n->tipo) {
        case N_NUM:  return (Valor){ n->valor, nullptr, 0 };
        case N_VAR:  return buscar(ent, n->var.nom, n->var.largo, n->linea);
        case N_ASIG: {
            Valor v = evaluar(n->bin.der, ent);
            if (ES_ERROR(v)) return v;
            definir(ent, n->bin.izq, v.num);
            return v;
        }
        case N_BIN: {
            Valor a = evaluar(n->bin.izq, ent);
            if (ES_ERROR(a)) return a;
            Valor b = evaluar(n->bin.der, ent);
            if (ES_ERROR(b)) return b;
            switch (n->bin.op) {
                case T_MAS:   return (Valor){ a.num + b.num, nullptr, 0 };
                case T_MENOS: return (Valor){ a.num - b.num, nullptr, 0 };
                case T_POR:   return (Valor){ a.num * b.num, nullptr, 0 };
                case T_ENTRE: return (Valor){ a.num / b.num, nullptr, 0 };
                default:      return (Valor){ 0, "operador invalido", n->linea };
            }
        }
    }
    return (Valor){ 0, "nodo desconocido", n->linea };
}

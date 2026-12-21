#define MANEJADOR(op)  [OP_##op] = manejar_##op

static void (*const tabla[])(Contexto *) = {
    MANEJADOR(SUMA), MANEJADOR(RESTA), MANEJADOR(SALTO),
};

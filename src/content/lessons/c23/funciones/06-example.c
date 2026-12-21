int contador(void) {
    static int n = 0;    // se inicializa una vez; persiste entre llamadas
    return ++n;          // 1, 2, 3, … en llamadas sucesivas
}

static int oculto = 42;  // solo visible en ESTE archivo (linkage interno)
extern int global;       // definido en OTRO archivo

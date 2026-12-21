typedef struct {
    Evento   datos[64];                    // capacidad potencia de dos
    uint32_t cabeza, cola;
} Cola;

bool cola_meter(Cola *c, Evento e) {
    if (c->cabeza - c->cola == 64) return false;   // lleno: el llamante decide
    c->datos[c->cabeza & 63] = e;
    c->cabeza++;
    return true;
}

static Nodo *expresion(Parser *ps, int minima) {
    Nodo *izq = unario(ps);
    for (;;) {
        int p = precedencia(ps->actual.tipo);
        if (p == 0 || p < minima) return izq;
        Tipo op = ps->actual.tipo;
        uint32_t ln = ps->actual.linea;
        avanzar(ps);
        Nodo *der = expresion(ps, p + 1);     // p + 1 asocia por la izquierda
        izq = nodo_bin(ps->arena, op, izq, der, ln);
    }
}

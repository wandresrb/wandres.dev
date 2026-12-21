Buffer crear() {
    Buffer b(100);
    rellenar(b);
    return b;              // bien: elisión, o movimiento implícito
}

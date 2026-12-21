struct Base    { int tipo; };
struct Circulo { int tipo; double radio; };
struct Rect    { int tipo; double ancho, alto; };

union Figura {
    struct Base    base;
    struct Circulo circulo;
    struct Rect    rect;
};

// Legal: 'tipo' pertenece a la secuencia inicial comun.
int etiqueta_de(const union Figura *f) { return f->base.tipo; }

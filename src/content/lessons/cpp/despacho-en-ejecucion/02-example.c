struct Figura { int tipo; int a, b; };

int area(const struct Figura *f) {
    switch (f->tipo) {
    case CIRCULO:   return 3 * f->a * f->a;
    case CUADRADO:  return f->a * f->a;
    }
    return 0;
}

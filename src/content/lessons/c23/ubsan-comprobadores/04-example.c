int f(int i) {
    return i + 1 > i;        /* el optimizador lo pliega a 1, siempre */
}

void g(int n) {
    for (int i = 0; i <= n; i++)   /* asume que i nunca envuelve:
                                      el bucle termina, luego puede
                                      convertirlo en aritmetica de 64 bits */
        trabajo(i);
}

int h(int x) { return abs(x); }    /* UB si x es INT_MIN */

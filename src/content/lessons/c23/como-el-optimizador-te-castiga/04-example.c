/* 1. se pliega a return 1: el optimizador sabe que x+1 nunca es menor que x */
int comprobar_a(int x) { return x + 1 > x; }

/* 2. la rama de error se borra entera */
int comprobar_b(int x, int y) {
    int s = x + y;
    if ((x > 0 && y > 0 && s < 0) || (x < 0 && y < 0 && s > 0))
        return -1;                  /* inalcanzable segun el optimizador */
    return s;
}

/* 3. el bucle se convierte en aritmetica de 64 bits o se declara infinito */
void recorrer(int n) {
    for (int i = 0; i <= n; i++)    /* asume que i nunca envuelve */
        trabajo(i);
}

/* 4. UB si len es grande: el producto desborda antes de compararse */
void *reservar(int n, int len) {
    if (n * len > LIMITE) return NULL;
    return malloc(n * len);
}

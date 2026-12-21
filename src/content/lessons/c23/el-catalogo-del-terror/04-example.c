#include <stdckdint.h>

/* correcto: detecta el desbordamiento sin provocarlo jamas */
int suma_segura(int x, int y, int *out) {
    return ckd_add(out, x, y) ? -1 : 0;
}

/* incorrecto: la comprobacion ya ejecuto la operacion indefinida */
int suma_ingenua(int x, int y, int *out) {
    *out = x + y;
    return (*out < x) ? -1 : 0;
}

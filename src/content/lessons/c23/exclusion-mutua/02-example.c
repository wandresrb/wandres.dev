#include <threads.h>

typedef struct {
    mtx_t candado;
    size_t n, capacidad;
    Elemento *datos;          /* invariante: n es menor o igual que capacidad */
} Lista;                      /*             y datos tiene capacidad huecos   */

bool lista_push(Lista *l, Elemento e) {
    mtx_lock(&l->candado);
    if (l->n == l->capacidad && !crecer(l)) {
        mtx_unlock(&l->candado);          /* toda salida debe desbloquear */
        return false;
    }
    l->datos[l->n++] = e;
    mtx_unlock(&l->candado);
    return true;
}

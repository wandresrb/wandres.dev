#include <threads.h>

static once_flag bandera = ONCE_FLAG_INIT;
static Recurso *recurso;                    /* interno: no sale del modulo */

static void construir(void) { recurso = recurso_crear(); }

Recurso *recurso_obtener(void) {
    call_once(&bandera, construir);         /* exactamente una vez, con hilos */
    return recurso;
}

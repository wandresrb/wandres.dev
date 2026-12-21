typedef struct { Nodo *ptr; uintptr_t etiqueta; } Etiquetado;
static _Atomic(Etiquetado) cabeza;      /* necesita CAS de doble ancho */

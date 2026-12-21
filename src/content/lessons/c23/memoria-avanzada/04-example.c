// se reserva un bloque de N nodos; los libres forman una lista enlazada.
// alloc = quitar el primero de la free list; free = volver a ponerlo.
Nodo *nodo_alloc(Pool *p);   // O(1), sin buscar
void  nodo_free(Pool *p, Nodo *n);

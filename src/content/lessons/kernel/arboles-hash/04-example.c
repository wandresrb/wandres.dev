#include <linux/hashtable.h>
DECLARE_HASHTABLE(mi_tabla, 8);     // 2^8 = 256 cubetas

struct entrada {
    int clave;
    struct hlist_node nodo;         // nodo de hash, embebido
};
hash_add(mi_tabla, &e->nodo, e->clave);

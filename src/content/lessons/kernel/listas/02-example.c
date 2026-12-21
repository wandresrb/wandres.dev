#include <linux/list.h>

struct tarea {
    int id;
    char nombre[32];
    struct list_head lista;    // el nodo va DENTRO de tus datos
};

static LIST_HEAD(mi_lista);    // la cabeza de la lista

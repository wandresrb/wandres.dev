#include <stddef.h>

#define container_of(ptr, tipo, miembro) \
    ((tipo *)((char *)(ptr) - offsetof(tipo, miembro)))

struct tarea *t = container_of(enlace, struct tarea, lista);

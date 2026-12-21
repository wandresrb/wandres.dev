// Listas intrusivas: el nodo vive DENTRO del objeto, no lo apunta.
struct list_head { struct list_head *next, *prev; };

struct tarea {
    int              prioridad;
    struct list_head enlace;        // el nodo forma parte del objeto
    char             nombre[32];
};

// Del nodo al objeto que lo contiene, en tiempo de compilacion:
#define container_of(ptr, tipo, campo) \
    ((tipo *)((unsigned char *)(ptr) - offsetof(tipo, campo)))

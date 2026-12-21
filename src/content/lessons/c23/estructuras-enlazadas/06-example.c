/* include/linux/list.h, esencia */
struct list_head { struct list_head *next, *prev; };

struct tarea {
    int              prioridad;
    char             nombre[32];
    struct list_head lista;      /* el enlace vive DENTRO del objeto */
};

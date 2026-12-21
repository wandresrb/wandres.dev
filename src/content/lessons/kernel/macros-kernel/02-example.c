struct tarea {
    int id;
    struct list_head lista;    // un campo embebido
    char nombre[32];
};

// tengo un 'struct list_head *ptr' que apunta al campo .lista de una tarea.
// ¿cómo obtengo la 'struct tarea' que lo contiene?
struct tarea *t = container_of(ptr, struct tarea, lista);

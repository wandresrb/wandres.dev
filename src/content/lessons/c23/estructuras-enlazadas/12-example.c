#define list_for_each_entry(pos, head, miembro)                        \
    for (pos = container_of((head)->next, typeof(*pos), miembro);      \
         &pos->miembro != (head);                                      \
         pos = container_of(pos->miembro.next, typeof(*pos), miembro))

struct tarea *t;
list_for_each_entry(t, &cola, lista)
    printf("%s\n", t->nombre);

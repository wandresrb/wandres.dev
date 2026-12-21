struct tarea *t = kmalloc(sizeof(*t), GFP_KERNEL);
t->id = 1;
list_add(&t->lista, &mi_lista);        // añadir al principio
list_add_tail(&t->lista, &mi_lista);   // o al final

list_del(&t->lista);                    // quitar de la lista

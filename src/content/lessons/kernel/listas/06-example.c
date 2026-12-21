struct tarea *t;
list_for_each_entry(t, &mi_lista, lista) {
    // 't' es un 'struct tarea *' completo, recuperado con container_of
    printk(KERN_INFO "tarea %d: %s\n", t->id, t->nombre);
}

// para borrar mientras recorres, usa la variante _safe:
struct tarea *t, *tmp;
list_for_each_entry_safe(t, tmp, &mi_lista, lista) {
    list_del(&t->lista);
    kfree(t);
}

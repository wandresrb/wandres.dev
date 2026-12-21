/* rastrear objetos de un asignador a medida */
kmemleak_alloc(obj, size, 1, GFP_KERNEL);   /* al repartirlo */
kmemleak_free(obj);                          /* al devolverlo */

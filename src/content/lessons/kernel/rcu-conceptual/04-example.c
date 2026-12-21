/* MAL: publicar sin barrera */
nuevo->valor = 42;
cfg = nuevo;             /* la CPU puede hacer visible 'cfg' ANTES del 42 */

/* Un lector concurrente: */
p = cfg;                 /* ve el puntero nuevo... */
usar(p->valor);          /* ...pero podria leer basura en vez del 42 */

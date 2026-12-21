/* patron correcto para un buffer que puede crecer */
size_t querido = kmalloc_size_roundup(nbytes);   /* p.ej. 65 -> 96 */
void  *buf = kmalloc(querido, GFP_KERNEL);
/* ahora los 'querido' bytes son legitimamente tuyos, KASAN contento */

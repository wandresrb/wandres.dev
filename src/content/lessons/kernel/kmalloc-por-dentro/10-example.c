void *p = kmalloc(65, GFP_KERNEL);
size_t real = ksize(p);       /* devuelve 96, no 65 */

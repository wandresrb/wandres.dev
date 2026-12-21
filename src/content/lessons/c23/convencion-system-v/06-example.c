struct Res { void *p; int err; };   /* 16 B: vuelve en rax y rdx, sin copia */
struct Res abrir(const char *ruta);

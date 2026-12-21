#include <dlfcn.h>

void *h = dlopen("./libcodec.so", RTLD_NOW | RTLD_LOCAL);
if (!h) { fprintf(stderr, "%s\n", dlerror()); return 1; }

dlerror();                                  /* limpia el estado previo */
void *dir = dlsym(h, "codec_decodificar");
const char *err = dlerror();                /* la unica comprobacion fiable */
if (err) { fprintf(stderr, "%s\n", err); dlclose(h); return 1; }

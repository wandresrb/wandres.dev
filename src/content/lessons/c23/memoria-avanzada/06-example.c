#include <stdlib.h>
void *p = aligned_alloc(64, 1024);   // 1024 bytes alineados a 64 (línea de caché)
free(p);
alignas(16) float vec[4];            // variable alineada a 16 bytes

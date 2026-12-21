/* buffer.c — todo lo demás vive aquí */
#include "buffer.h"
#include <stdlib.h>
#include <string.h>

struct Buffer { unsigned char *datos; size_t usado, cap; };  /* invisible fuera */

static size_t crecer(size_t cap) { return cap ? cap * 2 : 32; }  /* privada */

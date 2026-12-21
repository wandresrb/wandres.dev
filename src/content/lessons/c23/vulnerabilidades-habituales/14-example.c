char dst[8];
strncpy(dst, src, sizeof dst);   // si src mide 8+, dst queda SIN terminador
dst[sizeof dst - 1] = '\0';       // el remate imprescindible que casi nadie pone

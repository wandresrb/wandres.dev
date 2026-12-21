int n = snprintf(nullptr, 0, "%s=%d", clave, valor);   /* solo mide */
char *s = malloc((size_t)n + 1);
if (s) snprintf(s, (size_t)n + 1, "%s=%d", clave, valor);

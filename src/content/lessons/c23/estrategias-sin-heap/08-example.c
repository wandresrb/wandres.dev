char destino[64];
int n = snprintf(destino, sizeof destino, "%s:%d", host, puerto);
if (n < 0 || (size_t)n >= sizeof destino) return ERROR_TRUNCADO;   // no lo ignores

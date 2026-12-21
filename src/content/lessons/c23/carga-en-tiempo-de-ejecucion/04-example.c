typedef int (*fn_decodificar)(const uint8_t *ent, size_t n, uint8_t *sal);

fn_decodificar decodificar;
memcpy(&decodificar, &dir, sizeof dir);     /* portable y sin aviso */

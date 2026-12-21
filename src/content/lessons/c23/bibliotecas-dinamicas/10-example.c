#define API __attribute__((visibility("default")))

API int  util_hash(const char *s);   /* pertenece a la interfaz */
static int mezclar(unsigned x);      /* interno de la unidad */

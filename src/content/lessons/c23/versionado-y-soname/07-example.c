__asm__(".symver util_abrir_v1, util_abrir@UTIL_1.0");
__asm__(".symver util_abrir_v2, util_abrir@@UTIL_1.1");   /* la version por defecto */

int util_abrir_v1(const char *ruta);                       /* semantica antigua */
int util_abrir_v2(const char *ruta);                       /* semantica nueva */

// Punto de extension: la biblioteca ofrece un comportamiento por defecto
__attribute__((weak)) void al_fallar(const char *msg) {
    (void)msg;                  // no hacer nada, salvo que el usuario lo redefina
}

// Deteccion de una funcion opcional sin errores de enlazado
extern void perfilar_inicio(void) __attribute__((weak));

void arrancar(void) {
    if (perfilar_inicio) perfilar_inicio();   // nulo si nadie la define
}

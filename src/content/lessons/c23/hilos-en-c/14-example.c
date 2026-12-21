static once_flag inicializada = ONCE_FLAG_INIT;
static Registro *registro;

static void construir(void) { registro = registro_nuevo(); }

Registro *obtener(void) {
    call_once(&inicializada, construir);   /* exactamente una vez, en total */
    return registro;
}

class Sesion {
public:
    void enviar(const char *mensaje);
} SWIFT_SHARED_REFERENCE(sesion_retener, sesion_liberar);

void sesion_retener(Sesion *s);
void sesion_liberar(Sesion *s);

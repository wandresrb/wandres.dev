// sesion.h
class SWIFT_SHARED_REFERENCE(retener, liberar) Sesion {
public:
    void enviar(const char *mensaje);
};

void retener(Sesion *s);
void liberar(Sesion *s);

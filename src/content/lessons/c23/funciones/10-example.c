[[nodiscard]] int abrir(const char *ruta);  // avisa si ignoras el retorno
void usar([[maybe_unused]] int x);           // silencia "no usado" a propósito
[[noreturn]] void abortar(void);             // esta función no vuelve
[[deprecated("usa nueva_api")]] void vieja(void);

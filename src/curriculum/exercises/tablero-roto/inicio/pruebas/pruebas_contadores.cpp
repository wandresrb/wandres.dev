#include "contadores.hpp"

int main() {
    Contador c{.valor = 0, .maximo = 10};
    sumar(c, 7);
    sumar(c, 7);
    return c.valor == 10 ? 0 : 1;
}

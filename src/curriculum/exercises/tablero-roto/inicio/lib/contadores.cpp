#include "contadores.hpp"

std::size_t tamano_en_la_biblioteca() { return sizeof(Contador); }

void sumar(Contador& contador, Entero cantidad) {
    contador.valor += cantidad;
    if (contador.valor > contador.maximo) {
        contador.valor = contador.maximo;
    }
}

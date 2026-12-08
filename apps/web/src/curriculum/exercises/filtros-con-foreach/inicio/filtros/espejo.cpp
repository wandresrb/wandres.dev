#include "filtros.hpp"

std::string espejo(const std::string& texto) {
    std::string salida = texto;
    salida = std::string(texto.rbegin(), texto.rend());
    return salida;
}

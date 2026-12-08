#include "filtros.hpp"

std::string doble(const std::string& texto) {
    std::string salida = texto;
    salida += texto;
    return salida;
}

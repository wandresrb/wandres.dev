#include "filtros.hpp"

std::string mayusculas(const std::string& texto) {
    std::string salida = texto;
    for (char& c : salida) c = static_cast<char>(c >= 'a' && c <= 'z' ? c - 32 : c);
    return salida;
}

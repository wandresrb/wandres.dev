#include "filtros.hpp"

std::string rot13(const std::string& texto) {
    std::string salida = texto;
    for (char& c : salida) c = static_cast<char>(c >= 'a' && c <= 'z' ? (c - 'a' + 13) % 26 + 'a' : c);
    return salida;
}

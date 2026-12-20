#include "texto.hpp"

std::vector<std::string> partir(std::string_view texto, char separador) {
    std::vector<std::string> trozos;
    std::size_t desde = 0;
    while (true) {
        const auto hasta = texto.find(separador, desde);
        trozos.emplace_back(texto.substr(desde, hasta - desde));
        if (hasta == std::string_view::npos) {
            return trozos;
        }
        desde = hasta + 1;
    }
}

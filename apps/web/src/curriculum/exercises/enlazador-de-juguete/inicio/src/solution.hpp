#pragma once
// Escribe aquí las reglas del enlazador.
#include <map>
#include <string>
#include <vector>

class Enlazador {
public:
    // clase es "fuerte", "debil" o "interno".
    void define(const std::string& unidad, const std::string& simbolo, const std::string& clase) {
        (void)unidad;
        (void)simbolo;
        (void)clase;
    }

    void usa(const std::string& unidad, const std::string& simbolo) {
        (void)unidad;
        (void)simbolo;
    }

    // Enlaza las unidades de `orden`, en ese orden, y describe el resultado.
    std::string enlaza(const std::vector<std::string>& orden) {
        (void)orden;
        return "-";
    }
};

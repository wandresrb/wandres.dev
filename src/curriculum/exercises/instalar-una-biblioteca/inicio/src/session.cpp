// Una operación por línea y una línea de salida por operación:
// saluda nombre → el saludo; cuantos → archivos y carpetas que Meson instalaría;
// destino nombre → dónde caería, relativo al prefijo, o - si no se instala. Este archivo es fijo.
#include "intro.hpp"

#include <saludo.hpp>

#include <iostream>
#include <sstream>
#include <string>

static const std::string prefijo = "/opt/wandres/";

static std::string base(const std::string& ruta) {
    return ruta.substr(ruta.find_last_of('/') + 1);
}

static std::string destino(const std::string& nombre) {
    Json mapa = lee_json("build/meson-info/intro-installed.json");
    for (const auto& [origen, instalado] : mapa.objeto) {
        const std::string& ruta = instalado.texto;
        if (base(ruta) != nombre) continue;
        return ruta.starts_with(prefijo) ? ruta.substr(prefijo.size()) : ruta;
    }
    return "-";
}

int main() {
    std::string linea;
    while (std::getline(std::cin, linea)) {
        std::istringstream in(linea);
        std::string op, arg;
        in >> op >> arg;
        if (op == "saluda") {
            std::cout << saludo::saluda(arg) << '\n';
        } else if (op == "cuantos") {
            std::cout << lee_json("build/meson-info/intro-installed.json").objeto.size() << '\n';
        } else if (op == "destino") {
            std::cout << destino(arg) << '\n';
        } else {
            std::cout << "error\n";
        }
        std::cout.flush();
    }
}

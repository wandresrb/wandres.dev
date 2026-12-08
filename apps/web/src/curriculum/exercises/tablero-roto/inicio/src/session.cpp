// Una operación por línea en la entrada estándar. Este archivo es fijo.
#include "contadores.hpp"
#include "version.hpp"

#include <cstddef>
#include <expected>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>

namespace {

Contador contador{.valor = 0, .maximo = LIMITE_TABLERO};

std::expected<Entero, std::string> suma(Entero cantidad) {
    if (cantidad < 0) {
        return std::unexpected("negativo");
    }
    sumar(contador, cantidad);
    return contador.valor;
}

bool hay_prueba() {
    std::ifstream archivo("build/meson-info/intro-tests.json");
    std::ostringstream todo;
    todo << archivo.rdbuf();
    return todo.str().find("\"contadores\"") != std::string::npos;
}

std::string responde(const std::string& linea) {
    std::istringstream entrada(linea);
    std::string op;
    entrada >> op;
    if (op == "version") {
        return VERSION_TABLERO;
    }
    if (op == "limite") {
        return std::to_string(LIMITE_TABLERO);
    }
    if (op == "abi") {
        return sizeof(Contador) == tamano_en_la_biblioteca() ? "coincide" : "distinto";
    }
    if (op == "suma") {
        long long cantidad = 0;
        entrada >> cantidad;
        // Con otro tamaño de Contador, la biblioteca escribiría fuera del objeto.
        if (sizeof(Contador) != tamano_en_la_biblioteca()) {
            return "abi-rota";
        }
        const auto resultado = suma(static_cast<Entero>(cantidad));
        return resultado ? std::to_string(*resultado) : resultado.error();
    }
    if (op == "pruebas") {
        return hay_prueba() ? "1" : "0";
    }
    return "error";
}

}  // namespace

int main() {
    std::string linea;
    while (std::getline(std::cin, linea)) {
        std::cout << responde(linea) << std::endl;
    }
    return 0;
}

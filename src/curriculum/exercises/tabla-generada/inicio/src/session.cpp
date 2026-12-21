// Una operación por línea y una línea de salida por operación:
// color nombre → su valor, o -; cuantos → filas de la tabla; version → la del proyecto;
// max → el máximo de colores. Este archivo es fijo.
#include "config_tabla.h"
#include "tabla.hpp"

#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::string linea;
    while (std::getline(std::cin, linea)) {
        std::istringstream in(linea);
        std::string op, arg;
        in >> op >> arg;
        if (op == "color") {
            std::string r = "-";
            for (int i = 0; i < filas; ++i) {
                if (arg == tabla[i].nombre) r = tabla[i].valor;
            }
            std::cout << r << '\n';
        } else if (op == "cuantos") {
            std::cout << filas << '\n';
        } else if (op == "version") {
            std::cout << TABLA_VERSION << '\n';
        } else if (op == "max") {
            std::cout << TABLA_MAX << '\n';
        } else {
            std::cout << "error\n";
        }
        std::cout.flush();
    }
}

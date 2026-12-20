// Este archivo es fijo.
#include "proyecto_config.hpp"

#include <iostream>
#include <string>

#ifndef PROYECTO_VERSION
#define PROYECTO_VERSION "sin-version"
#endif

int main() {
    std::string op;
    while (std::getline(std::cin, op)) {
        if (op == "version") {
            std::cout << PROYECTO_VERSION << '\n';
        } else if (op == "idioma") {
            std::cout << IDIOMA << '\n';
        } else if (op == "maximo") {
            std::cout << MAXIMO << '\n';
        } else if (op == "metricas") {
#ifdef METRICAS
            std::cout << "si" << '\n';
#else
            std::cout << "no" << '\n';
#endif
        } else if (op == "asserts") {
#ifdef NDEBUG
            std::cout << "quitados" << '\n';
#else
            std::cout << "activos" << '\n';
#endif
        } else if (op == "optimizado") {
#ifdef __OPTIMIZE__
            std::cout << "si" << '\n';
#else
            std::cout << "no" << '\n';
#endif
        } else {
            std::cout << "error" << '\n';
        }
    }
}

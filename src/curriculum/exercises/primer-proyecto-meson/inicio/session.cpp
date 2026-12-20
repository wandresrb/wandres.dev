// Este archivo es fijo.
#include "formato.hpp"
#include "suma.hpp"

#include <iostream>
#include <sstream>
#include <string>

static std::string estandar() {
#if __cplusplus > 202002L
    return "c++23";
#else
    return "anterior";
#endif
}

int main() {
    std::string linea;
    while (std::getline(std::cin, linea)) {
        std::istringstream in(linea);
        std::string op;
        in >> op;
        if (op == "estandar") {
            std::cout << estandar() << '\n';
        } else if (op == "suma") {
            int a = 0;
            int b = 0;
            in >> a >> b;
            std::cout << suma(a, b) << '\n';
        } else if (op == "marca") {
            std::string texto;
            in >> texto;
            std::cout << marca(texto) << '\n';
        } else {
            std::cout << "error" << '\n';
        }
    }
}

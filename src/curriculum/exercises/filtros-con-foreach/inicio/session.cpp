// Este archivo es fijo.
#include "filtros/filtros.hpp"

#include <iostream>
#include <sstream>
#include <string>

static std::string activos() {
    std::string s;
    auto pon = [&s](const char* nombre) {
        if (!s.empty()) s += ' ';
        s += nombre;
    };
#ifdef CON_doble
    pon("doble");
#endif
#ifdef CON_espejo
    pon("espejo");
#endif
#ifdef CON_mayusculas
    pon("mayusculas");
#endif
#ifdef CON_rot13
    pon("rot13");
#endif
    return s.empty() ? "-" : s;
}

static std::string filtra(const std::string& nombre, const std::string& texto) {
#ifdef CON_doble
    if (nombre == "doble") return doble(texto);
#endif
#ifdef CON_espejo
    if (nombre == "espejo") return espejo(texto);
#endif
#ifdef CON_mayusculas
    if (nombre == "mayusculas") return mayusculas(texto);
#endif
#ifdef CON_rot13
    if (nombre == "rot13") return rot13(texto);
#endif
    (void)nombre;
    (void)texto;
    return "no-compilado";
}

int main() {
    std::string linea;
    while (std::getline(std::cin, linea)) {
        std::istringstream in(linea);
        std::string op;
        std::string nombre;
        std::string texto;
        in >> op >> nombre >> texto;
        if (op == "activos") {
            std::cout << activos() << '\n';
        } else if (op == "filtra") {
            std::cout << filtra(nombre, texto) << '\n';
        } else {
            std::cout << "error" << '\n';
        }
    }
}

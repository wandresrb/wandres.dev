// Este archivo es fijo.
#include "meson_info.hpp"
#include "motor/motor.hpp"

#include <iostream>
#include <sstream>
#include <string>

#ifndef MOTOR_API
#define MOTOR_API 0
#endif

int main() {
    info::Valor objetivos = info::lee("intro-targets.json");
    info::Valor opciones = info::lee("intro-buildoptions.json");
    std::string linea;
    while (std::getline(std::cin, linea)) {
        std::istringstream in(linea);
        std::string op;
        std::string nombre;
        in >> op >> nombre;
        if (op == "area") {
            int ancho = std::stoi(nombre);
            int alto = 0;
            in >> alto;
            std::cout << motor::area(ancho, alto) << '\n';
        } else if (op == "api") {
            std::cout << MOTOR_API << '\n';
        } else if (op == "interna") {
            std::cout << (motor::vio_la_bandera() ? "contaminada" : "limpia") << '\n';
        } else if (op == "tipo" || op == "fuentes") {
            const info::Valor* objetivo = info::busca(objetivos, nombre);
            if (!objetivo) {
                std::cout << "no-existe" << '\n';
            } else if (op == "tipo") {
                std::cout << objetivo->campo("type")->texto << '\n';
            } else {
                std::cout << info::une(info::fuentes(*objetivo)) << '\n';
            }
        } else if (op == "opcion") {
            const info::Valor* opcion = info::busca(opciones, nombre);
            std::cout << (opcion ? opcion->campo("value")->texto : "no-existe") << '\n';
        } else {
            std::cout << "error" << '\n';
        }
    }
}

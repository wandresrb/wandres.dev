// Este archivo es fijo.
#include "meson_info.hpp"
#include "motor.hpp"

#include <iostream>
#include <set>
#include <sstream>
#include <string>

static std::string objetivos(const info::Valor& lista) {
    std::vector<std::string> nombres;
    for (const auto& v : lista.lista) {
        if (const info::Valor* n = v.campo("name")) nombres.push_back(n->texto);
    }
    std::sort(nombres.begin(), nombres.end());
    return info::une(nombres);
}

static std::string afecta(const info::Valor& lista, const std::string& archivo) {
    std::set<std::string> salida;
    bool biblioteca = false;
    for (const auto& v : lista.lista) {
        auto f = info::fuentes(v);
        if (std::find(f.begin(), f.end(), archivo) == f.end()) continue;
        salida.insert(v.campo("name")->texto);
        biblioteca = biblioteca || v.campo("type")->texto.find("library") != std::string::npos;
    }
    if (biblioteca) {
        for (const auto& v : lista.lista) {
            if (v.campo("type")->texto == "executable") salida.insert(v.campo("name")->texto);
        }
    }
    return info::une(std::vector<std::string>(salida.begin(), salida.end()));
}

int main() {
    info::Valor lista = info::lee("intro-targets.json");
    std::string linea;
    while (std::getline(std::cin, linea)) {
        std::istringstream in(linea);
        std::string op;
        std::string nombre;
        in >> op >> nombre;
        const info::Valor* objetivo = info::busca(lista, nombre);
        if (op == "area") {
            int ancho = std::stoi(nombre);
            int alto = 0;
            in >> alto;
            std::cout << etiqueta(area(ancho, alto)) << '\n';
        } else if (op == "objetivos") {
            std::cout << objetivos(lista) << '\n';
        } else if (op == "afecta") {
            std::cout << afecta(lista, nombre) << '\n';
        } else if (!objetivo) {
            std::cout << "no-existe" << '\n';
        } else if (op == "tipo") {
            std::cout << objetivo->campo("type")->texto << '\n';
        } else if (op == "fuentes") {
            std::cout << info::une(info::fuentes(*objetivo)) << '\n';
        } else if (op == "por-defecto") {
            std::cout << (objetivo->campo("build_by_default")->texto == "true" ? "si" : "no") << '\n';
        } else {
            std::cout << "error" << '\n';
        }
    }
}

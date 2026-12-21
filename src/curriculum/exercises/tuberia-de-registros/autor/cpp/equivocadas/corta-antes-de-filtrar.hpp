// concepto: cpp-vistas-perezosas
#pragma once
#include "registro.hpp"

#include <algorithm>
#include <functional>
#include <ranges>
#include <string>
#include <vector>

inline std::vector<int> primeros_fallos(const std::vector<Registro>& rs, int n, Contador& c) {
    auto es_fallo = [&c](const Registro& r) {
        c.mira();
        return r.estado >= 500;
    };
    std::vector<int> salida;
    for (int ms : rs | std::views::take(n) | std::views::filter(es_fallo) |
                      std::views::transform(&Registro::ms)) {
        salida.push_back(ms);
    }
    return salida;
}

inline std::vector<std::string> numera_fallos(const std::vector<Registro>& rs) {
    std::vector<std::string> salida;
    int k = 0;
    for (const Registro& r :
         rs | std::views::filter([](const Registro& x) { return x.estado >= 500; })) {
        salida.push_back(std::to_string(++k) + ":" + r.ruta);
    }
    return salida;
}

inline auto mas_lentas(const std::vector<Registro>& rs, int n) {
    std::vector<Registro> copia = rs;
    std::ranges::stable_sort(copia, std::ranges::greater{}, &Registro::ms);
    std::vector<int> salida;
    for (int ms : copia | std::views::transform(&Registro::ms) | std::views::take(n)) {
        salida.push_back(ms);
    }
    return salida;
}

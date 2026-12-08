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
    for (int ms : rs | std::views::filter(es_fallo) | std::views::transform(&Registro::ms) |
                      std::views::take(n)) {
        salida.push_back(ms);
    }
    return salida;
}

inline std::vector<std::string> numera_fallos(const std::vector<Registro>& rs) {
    std::vector<std::string> salida;
    int k = 0;
    auto numerados = rs | std::views::transform([&k](const Registro& x) {
        ++k;
        return std::pair<int, const Registro*>{k, &x};
    });
    for (auto [i, r] :
         numerados | std::views::filter([](auto p) { return p.second->estado >= 500; })) {
        salida.push_back(std::to_string(i) + ":" + r->ruta);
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

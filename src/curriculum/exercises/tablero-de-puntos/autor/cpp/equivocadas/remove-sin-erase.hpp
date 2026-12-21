// concepto: cpp-algoritmos-estandar
#pragma once
#include <algorithm>
#include <cstddef>
#include <functional>
#include <iterator>
#include <numeric>
#include <string>
#include <tuple>
#include <vector>

struct Jugador {
    std::string nombre;
    int puntos = 0;
    double bono = 0;
};

inline std::vector<std::string> mejores(const std::vector<Jugador>& v, int k) {
    std::vector<Jugador> copia = v;
    auto n = std::min(static_cast<std::size_t>(k), copia.size());
    auto fin = copia.begin() + static_cast<std::ptrdiff_t>(n);
    std::partial_sort(copia.begin(), fin, copia.end(), [](const Jugador& a, const Jugador& b) {
        return std::tie(b.puntos, a.nombre) < std::tie(a.puntos, b.nombre);
    });
    std::vector<std::string> nombres;
    std::transform(copia.begin(), fin, std::back_inserter(nombres),
                   [](const Jugador& j) { return j.nombre; });
    return nombres;
}

inline int quita_menores(std::vector<Jugador>& v, int umbral) {
    auto fin = std::remove_if(v.begin(), v.end(), [umbral](const Jugador& j) { return j.puntos < umbral; });
    return static_cast<int>(v.end() - fin);
}

inline std::vector<int> puntos_ordenados(const std::vector<Jugador>& v) {
    std::vector<int> p;
    std::transform(v.begin(), v.end(), std::back_inserter(p),
                   [](const Jugador& j) { return j.puntos; });
    std::sort(p.begin(), p.end());
    return p;
}

inline int cuantos_entre(const std::vector<Jugador>& v, int a, int b) {
    auto p = puntos_ordenados(v);
    return static_cast<int>(std::upper_bound(p.begin(), p.end(), b) -
                            std::lower_bound(p.begin(), p.end(), a));
}

inline std::vector<int> distintos(const std::vector<Jugador>& v) {
    auto p = puntos_ordenados(v);
    p.erase(std::unique(p.begin(), p.end()), p.end());
    return p;
}

inline double suma_bonos(const std::vector<Jugador>& v) {
    return std::accumulate(v.begin(), v.end(), 0.0,
                           [](double s, const Jugador& j) { return s + j.bono; });
}

inline int cuenta_pares(const std::vector<Jugador>& v) {
    int n = 0;
    std::for_each(v.begin(), v.end(), [&n](const Jugador& j) {
        if (j.puntos % 2 == 0) ++n;
    });
    return n;
}

inline auto hace_contador(int inicio, int paso) {
    return [valor = inicio, paso]() mutable {
        int v = valor;
        valor += paso;
        return v;
    };
}

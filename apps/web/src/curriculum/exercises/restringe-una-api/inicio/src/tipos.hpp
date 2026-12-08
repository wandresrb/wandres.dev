#pragma once
// Tipos de prueba. Este archivo es fijo.
#include <cstddef>

struct SinOrden {
    int x;
};

struct Vacio {
    void operator<(const Vacio&) const {}
};

struct SoloMenor {
    int v;
    bool operator<(const SoloMenor& o) const { return v < o.v; }
};

struct CasiLista {
    std::size_t size() const { return 3; }
};

struct ListaPropia {
    using value_type = int;
    const int* begin() const { return datos; }
    const int* end() const { return datos + 2; }
    std::size_t size() const { return 2; }
    int datos[2] = {1, 2};
};

#pragma once
// Escribe aquí. Mira src/memoria.hpp.
#include "memoria.hpp"

#include <cstdint>
#include <string>
#include <vector>

class Sombra {
public:
    // La dirección de un bloque de n bytes.
    std::uint64_t reserva(std::uint64_t n) {
        (void)n;
        return kBase + kZonaRoja;
    }

    // ok, double-free o bad-free.
    std::string libera(std::uint64_t dir) {
        (void)dir;
        return "ok";
    }

    // ok, heap-use-after-free o heap-buffer-overflow. La lectura puede cruzar dos grupos.
    std::string lee(std::uint64_t dir, int t) {
        (void)dir;
        (void)t;
        return "ok";
    }

    // El byte de sombra del grupo de 8 bytes que contiene dir.
    unsigned char sombra(std::uint64_t dir) const {
        (void)dir;
        return kRoja;
    }
};

// v[n / 2] tras ordenar.
inline long mediana(std::vector<long> v) {
    return v.empty() ? 0 : v[0];
}

// Por rango más cercano: la posición ⌈p × n / 100⌉, contando desde 1.
inline long percentil(std::vector<long> v, int p) {
    (void)p;
    return v.empty() ? 0 : v[0];
}

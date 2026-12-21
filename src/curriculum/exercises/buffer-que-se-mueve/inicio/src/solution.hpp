#pragma once
// Escribe aquí. Mira src/memoria.hpp para ver qué ofrece.
#include "memoria.hpp"

#include <algorithm>
#include <cstddef>
#include <utility>

class Buffer {
public:
    explicit Buffer(std::size_t n) : datos_(memoria::pide(n)), n_(n) {}
    ~Buffer() { memoria::devuelve(datos_); }

    // Faltan las cuatro funciones de copia y movimiento.

    std::size_t size() const { return n_; }
    int& operator[](std::size_t i) { return datos_[i]; }
    const int& operator[](std::size_t i) const { return datos_[i]; }

private:
    int* datos_;
    std::size_t n_;
};

// concepto: cpp-regla-de-cero-y-cinco
#pragma once
#include "memoria.hpp"

#include <algorithm>
#include <cstddef>
#include <utility>

class Buffer {
public:
    explicit Buffer(std::size_t n) : datos_(memoria::pide(n)), n_(n) {}
    ~Buffer() { memoria::devuelve(datos_); }

    Buffer(const Buffer& o) : datos_(memoria::pide(o.n_)), n_(o.n_) {
        std::copy_n(o.datos_, n_, datos_);
    }
    Buffer& operator=(const Buffer& o) {
        if (this == &o) return *this;
        Buffer copia(o);
        std::swap(datos_, copia.datos_);
        std::swap(n_, copia.n_);
        return *this;
    }


    std::size_t size() const { return n_; }
    int& operator[](std::size_t i) { return datos_[i]; }
    const int& operator[](std::size_t i) const { return datos_[i]; }

private:
    int* datos_;
    std::size_t n_;
};

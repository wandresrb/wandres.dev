// concepto: cpp-mover-recursos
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

    Buffer(Buffer&& o)
        : datos_(std::exchange(o.datos_, nullptr)), n_(std::exchange(o.n_, 0)) {}
    Buffer& operator=(Buffer&& o) noexcept {
        if (this == &o) return *this;
        memoria::devuelve(datos_);
        datos_ = std::exchange(o.datos_, nullptr);
        n_ = std::exchange(o.n_, 0);
        return *this;
    }

    std::size_t size() const { return n_; }
    int& operator[](std::size_t i) { return datos_[i]; }
    const int& operator[](std::size_t i) const { return datos_[i]; }

private:
    int* datos_;
    std::size_t n_;
};

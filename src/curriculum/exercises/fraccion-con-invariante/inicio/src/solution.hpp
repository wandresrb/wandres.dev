#pragma once
// Escribe aquí. El constructor debe dejar el invariante cumplido.
#include <compare>
#include <numeric>
#include <stdexcept>

class Fraccion {
public:
    Fraccion(long long n, long long d) : n_(n), d_(d) {}  // Falta: comprobar y normalizar.

    long long num() const { return n_; }
    long long den() const { return d_; }

    Fraccion operator+(const Fraccion& o) const {
        return Fraccion(n_ * o.d_ + o.n_ * d_, d_ * o.d_);
    }

    bool operator==(const Fraccion&) const = default;
    auto operator<=>(const Fraccion&) const = default;  // Falta: ordenar por el valor.

private:
    long long n_;
    long long d_;
};

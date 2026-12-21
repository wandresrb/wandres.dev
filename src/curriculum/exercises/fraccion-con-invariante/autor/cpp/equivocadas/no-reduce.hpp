// concepto: cpp-constructor-e-invariante
#pragma once
#include <compare>
#include <numeric>
#include <stdexcept>

class Fraccion {
public:
    Fraccion(long long n, long long d) {
        if (d == 0) throw std::invalid_argument("denominador cero");
        if (d < 0) {
            n = -n;
            d = -d;
        }
        n_ = n;
        d_ = d;
    }

    long long num() const { return n_; }
    long long den() const { return d_; }

    Fraccion operator+(const Fraccion& o) const {
        return Fraccion(n_ * o.d_ + o.n_ * d_, d_ * o.d_);
    }

    bool operator==(const Fraccion&) const = default;

    std::strong_ordering operator<=>(const Fraccion& o) const {
        return n_ * o.d_ <=> o.n_ * d_;
    }

private:
    long long n_;
    long long d_;
};

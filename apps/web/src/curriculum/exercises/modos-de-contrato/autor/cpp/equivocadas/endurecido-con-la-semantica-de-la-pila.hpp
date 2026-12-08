// concepto: cpp-seguridad-al-recompilar
#pragma once
#include "contrato.hpp"

#include <cstddef>
#include <string>
#include <utility>
#include <vector>

template <typename P>
void comprueba(Semantica s, Tipo tipo, const std::string& texto, const Manejador& m, P predicado) {
    if (s == Semantica::ignore) return;
    bool bien = false;
    bool por_excepcion = false;
    try {
        bien = predicado();
    } catch (...) {
        por_excepcion = true;
    }
    if (bien) return;
    if (s == Semantica::quick_enforce) throw Terminacion{};
    m(Violacion{tipo, s, texto, por_excepcion});
    if (s == Semantica::enforce) throw Terminacion{};
}

class Pila {
public:
    Pila(Semantica s, Manejador m) : s_(s), m_(std::move(m)) {}

    void poner(int x) {
        comprueba(s_, Tipo::pre, "no-llena", m_, [&] { return d_.size() < kCapacidad; });
        if (d_.size() < kCapacidad) d_.push_back(x);
    }

    int sacar() {
        comprueba(s_, Tipo::pre, "no-vacia", m_, [&] { return !d_.empty(); });
        if (d_.empty()) return -1;
        int x = d_.back();
        d_.pop_back();
        return x;
    }

    std::size_t tam() const { return d_.size(); }

    int leer(std::size_t i) const {
        comprueba(s_, Tipo::pre, "en-rango", m_, [&] { return i < d_.size(); });
        return i < d_.size() ? d_[i] : -1;
    }

private:
    Semantica s_;
    Manejador m_;
    std::vector<int> d_;
};

#pragma once
// Escribe aquí. Mira src/contrato.hpp. Terminar es lanzar Terminacion.
#include "contrato.hpp"

#include <cstddef>
#include <string>
#include <utility>
#include <vector>

template <typename P>
void comprueba(Semantica s, Tipo tipo, const std::string& texto, const Manejador& m, P predicado) {
    if (!predicado()) m(Violacion{tipo, s, texto, false});
}

class Pila {
public:
    Pila(Semantica s, Manejador m) : s_(s), m_(std::move(m)) {}

    // pre no-llena
    void poner(int x) { d_.push_back(x); }

    // pre no-vacia. Si sigue con la pila vacía, devuelve -1.
    int sacar() {
        int x = d_.back();
        d_.pop_back();
        return x;
    }

    std::size_t tam() const { return d_.size(); }

    // Precondición endurecida en-rango: siempre quick_enforce.
    int leer(std::size_t i) const { return d_.at(i); }

private:
    Semantica s_;
    Manejador m_;
    std::vector<int> d_;
};

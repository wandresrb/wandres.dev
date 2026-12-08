#pragma once
// Escribe aquí. Mira src/rastro.hpp para ver qué cuenta Rastro.
#include "rastro.hpp"

#include <cstddef>
#include <string>
#include <utility>
#include <vector>

// Falta: las sobrecargas para Rastro& y para Rastro&&.
inline std::string que_es(const Rastro&) { return "const"; }

inline std::string pasa(Rastro&& r) {
    return que_es(r);  // ¿Qué es r aquí?
}

class Almacen {
public:
    void poner(const Rastro& r) { datos_.push_back(r); }
    // Falta: la sobrecarga que no copia.
    std::size_t tamano() const { return datos_.size(); }

private:
    std::vector<Rastro> datos_;
};

inline Rastro crea(int v) {
    Rastro r(v);
    return std::move(r);  // ¿Ayuda este std::move?
}

inline const Rastro& mayor(const Rastro& a, const Rastro& b) {
    return a.valor() > b.valor() ? a : b;  // ¿Y si a y b son temporales?
}

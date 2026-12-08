// concepto: cpp-elision-de-copia
#pragma once
#include "rastro.hpp"

#include <cstddef>
#include <string>
#include <utility>
#include <vector>

inline std::string que_es(Rastro&) { return "lvalue"; }
inline std::string que_es(const Rastro&) { return "const"; }
inline std::string que_es(Rastro&&) { return "rvalue"; }

inline std::string pasa(Rastro&& r) {
    return que_es(std::move(r));
}

class Almacen {
public:
    void poner(const Rastro& r) { datos_.push_back(r); }
    void poner(Rastro&& r) { datos_.push_back(std::move(r)); }
    std::size_t tamano() const { return datos_.size(); }

private:
    std::vector<Rastro> datos_;
};

inline Rastro crea(int v) {
    Rastro r(v);
    return std::move(r);
}

inline Rastro mayor(const Rastro& a, const Rastro& b) {
    return a.valor() > b.valor() ? a : b;
}

#pragma once
// Simula una API de C. Este archivo es fijo.
#include <algorithm>
#include <string>
#include <vector>

namespace sistema {

struct Estado {
    int siguiente = 1;
    std::vector<int> abiertos;
    std::string bitacora;
};

inline Estado& estado() {
    static Estado e;
    return e;
}

inline void anota(const std::string& paso) {
    auto& b = estado().bitacora;
    if (!b.empty()) b += ' ';
    b += paso;
}

inline int abrir() {
    int id = estado().siguiente++;
    estado().abiertos.push_back(id);
    anota("a" + std::to_string(id));
    return id;
}

inline void cerrar(int id) {
    auto& v = estado().abiertos;
    auto it = std::find(v.begin(), v.end(), id);
    if (it == v.end()) {
        anota("doble");
        return;
    }
    v.erase(it);
    anota("c" + std::to_string(id));
}

inline void reiniciar() { estado() = Estado{}; }

}  // namespace sistema

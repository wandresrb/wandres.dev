#pragma once
// Un new y un delete que llevan la cuenta. Este archivo es fijo.
#include <cstddef>
#include <set>

namespace memoria {

struct Estado {
    std::set<int*> vivos;
    int reservas = 0;
    int invalidas = 0;
};

inline Estado& estado() {
    static Estado e;
    return e;
}

inline int* pide(std::size_t n) {
    int* p = new int[n]{};
    estado().vivos.insert(p);
    ++estado().reservas;
    return p;
}

inline void devuelve(int* p) {
    if (p == nullptr) return;
    if (estado().vivos.erase(p) == 0) {
        ++estado().invalidas;
        return;
    }
    delete[] p;
}

inline void reinicia() {
    for (int* p : estado().vivos) delete[] p;
    estado() = Estado{};
}

}  // namespace memoria

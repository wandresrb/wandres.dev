#pragma once
// Escribe aquí, con vistas de <ranges>. Mira src/registro.hpp.
#include "registro.hpp"

#include <algorithm>
#include <functional>
#include <ranges>
#include <string>
#include <vector>

// Los ms de las primeras n peticiones con estado >= 500, en orden. Llama a c.mira() cada vez que
// examines un registro, y no examines todos si no hace falta.
inline std::vector<int> primeros_fallos(const std::vector<Registro>& rs, int n, Contador& c) {
    std::vector<int> salida;
    for (const Registro& r : rs) {
        c.mira();
        if (r.estado >= 500) salida.push_back(r.ms);
    }
    return salida;
}

// Una etiqueta "k:ruta" por cada petición con estado >= 500, con k = 1, 2, 3...
inline std::vector<std::string> numera_fallos(const std::vector<Registro>& rs) {
    return {};
}

// Los ms de las n peticiones más lentas, de mayor a menor. `rs` no se toca. Puedes devolver lo que
// quieras que se pueda recorrer: por eso el tipo de retorno es `auto`.
inline auto mas_lentas(const std::vector<Registro>& rs, int n) {
    return std::vector<int>{};
}

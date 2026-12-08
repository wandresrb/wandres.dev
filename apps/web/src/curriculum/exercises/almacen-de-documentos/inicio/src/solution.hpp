#pragma once
// Escribe aquí. Mira src/biblioteca.hpp para ver Documento.
#include "biblioteca.hpp"

#include <cstddef>
#include <map>
#include <memory>
#include <string>
#include <string_view>
#include <vector>

class Almacen {
public:
    std::shared_ptr<const Documento> abre(const std::string& nombre) {
        // Por ahora carga siempre: falta la caché.
        return std::make_shared<const Documento>(nombre);
    }

    std::size_t en_memoria() const { return 0; }
};

inline std::vector<std::string_view> palabras(std::string_view texto) {
    // Falta partir el texto.
    return {texto};
}

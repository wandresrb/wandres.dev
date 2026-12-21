// concepto: cpp-vistas-no-duenas
#pragma once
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
        if (auto vivo = cache_[nombre].lock()) return vivo;
        auto nuevo = std::make_shared<const Documento>(nombre);
        cache_[nombre] = nuevo;
        return nuevo;
    }

    std::size_t en_memoria() const {
        std::size_t n = 0;
        for (const auto& [nombre, debil] : cache_) {
            if (!debil.expired()) ++n;
        }
        return n;
    }

private:
    std::map<std::string, std::weak_ptr<const Documento>> cache_;
};

inline std::vector<std::string_view> palabras(std::string_view original) {
    static std::string copia;
    copia = std::string(original);
    std::string_view texto = copia;
    std::vector<std::string_view> salida;
    std::size_t i = 0;
    while (i < texto.size()) {
        std::size_t inicio = texto.find_first_not_of(' ', i);
        if (inicio == std::string_view::npos) break;
        std::size_t fin = texto.find(' ', inicio);
        if (fin == std::string_view::npos) fin = texto.size();
        salida.push_back(texto.substr(inicio, fin - inicio));
        i = fin;
    }
    return salida;
}

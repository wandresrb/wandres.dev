#pragma once
// Escribe aquí. Mira src/auditoria.hpp.
#include "auditoria.hpp"

#include <charconv>
#include <expected>
#include <map>
#include <optional>
#include <string>
#include <string_view>
#include <utility>
#include <vector>

// vacio si no hay texto; no_numero si no es un entero completo; negativo si es menor que 0.
inline std::expected<int, Fallo> leer_monto(std::string_view texto) {
    int n = 0;
    std::from_chars(texto.data(), texto.data() + texto.size(), n);
    return n;
}

// "cuenta monto", separados por un espacio. Sin espacio, o sin cuenta: vacio.
inline std::expected<Asiento, Fallo> leer_asiento(std::string_view linea) {
    return Asiento{std::string(linea), 0};
}

class Libro {
public:
    // Por cada asiento: audita, suma al saldo y lo guarda. Si auditar lanza, el libro queda como estaba.
    void aplicar(const std::vector<Asiento>& lote) {
        for (const Asiento& a : lote) {
            auditar(a.cuenta, a.monto);
            saldos_[a.cuenta] += a.monto;
            asientos_.push_back(a);
        }
    }

    int saldo(const std::string& cuenta) const {
        auto it = saldos_.find(cuenta);
        return it == saldos_.end() ? 0 : it->second;
    }

    // El monto del último asiento de esa cuenta, si tiene alguno.
    std::optional<int> ultimo(const std::string& cuenta) const {
        return std::nullopt;
    }

    std::size_t cuantos() const { return asientos_.size(); }

private:
    std::map<std::string, int> saldos_;
    std::vector<Asiento> asientos_;
};

// concepto: cpp-garantias-de-excepcion
#pragma once
#include "auditoria.hpp"

#include <charconv>
#include <expected>
#include <map>
#include <optional>
#include <ranges>
#include <string>
#include <string_view>
#include <utility>
#include <vector>

inline std::expected<int, Fallo> leer_monto(std::string_view texto) {
    if (texto.empty()) return std::unexpected(Fallo::vacio);
    int n = 0;
    const char* fin = texto.data() + texto.size();
    auto [p, ec] = std::from_chars(texto.data(), fin, n);
    if (ec != std::errc{} || p != fin) return std::unexpected(Fallo::no_numero);
    if (n < 0) return std::unexpected(Fallo::negativo);
    return n;
}

inline std::expected<Asiento, Fallo> leer_asiento(std::string_view linea) {
    auto espacio = linea.find(' ');
    if (espacio == std::string_view::npos || espacio == 0) return std::unexpected(Fallo::vacio);
    std::string cuenta(linea.substr(0, espacio));
    return leer_monto(linea.substr(espacio + 1)).transform([&](int monto) {
        return Asiento{cuenta, monto};
    });
}

class Libro {
public:
    void aplicar(const std::vector<Asiento>& lote) noexcept {
        Libro nuevo = *this;
        for (const Asiento& a : lote) {
            auditar(a.cuenta, a.monto);
            nuevo.saldos_[a.cuenta] += a.monto;
            nuevo.asientos_.push_back(a);
        }
        swap(nuevo);
    }

    void swap(Libro& otro) noexcept {
        saldos_.swap(otro.saldos_);
        asientos_.swap(otro.asientos_);
    }

    int saldo(const std::string& cuenta) const {
        auto it = saldos_.find(cuenta);
        return it == saldos_.end() ? 0 : it->second;
    }

    std::optional<int> ultimo(const std::string& cuenta) const {
        for (const Asiento& a : asientos_ | std::views::reverse) {
            if (a.cuenta == cuenta) return a.monto;
        }
        return std::nullopt;
    }

    std::size_t cuantos() const { return asientos_.size(); }

private:
    std::map<std::string, int> saldos_;
    std::vector<Asiento> asientos_;
};

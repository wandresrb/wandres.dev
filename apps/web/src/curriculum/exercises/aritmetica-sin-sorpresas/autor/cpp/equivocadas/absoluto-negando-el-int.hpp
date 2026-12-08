// concepto: cpp-comportamiento-indefinido
#pragma once
#include <climits>
#include <cstddef>
#include <cstdint>
#include <cstring>
#include <numeric>
#include <optional>

inline std::optional<int> suma_segura(int a, int b) {
    if (b > 0 && a > INT_MAX - b) return std::nullopt;
    if (b < 0 && a < INT_MIN - b) return std::nullopt;
    return a + b;
}

inline int media(int a, int b) { return std::midpoint(a, b); }

inline unsigned valor_absoluto(int a) {
    return static_cast<unsigned>(a < 0 ? -a : a);
}

inline std::uint32_t desplaza(std::uint32_t v, unsigned n) { return n < 32 ? v << n : 0; }

inline std::uint32_t leer_u32(const unsigned char* datos, std::size_t d) {
    std::uint32_t v;
    std::memcpy(&v, datos + d, sizeof v);
    return v;
}

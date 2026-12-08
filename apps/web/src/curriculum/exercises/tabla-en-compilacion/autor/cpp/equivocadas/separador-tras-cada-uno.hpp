// concepto: cpp-paquetes-variadicos
#pragma once
#include <array>
#include <cstdint>
#include <string>
#include <string_view>

constexpr std::array<std::uint32_t, 256> crear_tabla() {
    std::array<std::uint32_t, 256> t{};
    for (std::uint32_t i = 0; i < 256; ++i) {
        std::uint32_t c = i;
        for (int k = 0; k < 8; ++k) c = (c & 1) ? 0xEDB88320u ^ (c >> 1) : c >> 1;
        t[i] = c;
    }
    return t;
}

inline constexpr auto TABLA = crear_tabla();

constexpr std::uint32_t crc32(std::string_view s) {
    std::uint32_t c = 0xFFFFFFFFu;
    for (unsigned char b : s) c = TABLA[(c ^ b) & 0xFF] ^ (c >> 8);
    return c ^ 0xFFFFFFFFu;
}

template <typename... Ts>
constexpr int suma(Ts... xs) {
    return (0 + ... + xs);
}

template <typename... Ts>
constexpr int resta(Ts... xs) {
    if constexpr (sizeof...(xs) == 0) {
        return 0;
    } else {
        return (... - xs);
    }
}

template <typename T, typename... R>
std::string une_desde(std::string_view sep, const T& primero, const R&... resto) {
    std::string s = std::to_string(primero);
    s += sep;
    ((s += std::to_string(resto), s += sep), ...);
    return s;
}

template <typename... Ts>
std::string une(std::string_view sep, const Ts&... xs) {
    if constexpr (sizeof...(xs) == 0) {
        return "";
    } else {
        return une_desde(sep, xs...);
    }
}

template <typename... Ts>
constexpr bool todos_positivos(Ts... xs) {
    return ((xs > 0) && ...);
}

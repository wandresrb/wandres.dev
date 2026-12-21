#include "doctest.h"
#include "solution.hpp"

#include <array>
#include <climits>
#include <cstdint>
#include <optional>
#include <string>

namespace doctest {
template <> struct StringMaker<std::optional<int>> {
    static String convert(const std::optional<int>& v) {
        return v ? std::to_string(*v).c_str() : "desborda";
    }
};
}

using Resultado = std::optional<int>;

namespace {

// 32 bytes con valores conocidos: 0x01, 0x12, 0x23, 0x34, ...
// Alineado a 8 bytes: un desplazamiento impar deja el puntero desalineado.
struct Bytes {
    alignas(8) std::array<unsigned char, 32> datos{};
    Bytes() {
        for (std::size_t i = 0; i < datos.size(); ++i) {
            datos[i] = static_cast<unsigned char>(i * 17 + 1);
        }
    }
};

}  // namespace

TEST_SUITE("cpp-comportamiento-indefinido") {

TEST_CASE("suma-en-el-limite") {
    CHECK(suma_segura(2, 3) == Resultado{5});
    CHECK(suma_segura(-5, 3) == Resultado{-2});
    CHECK(suma_segura(INT_MAX, 1) == Resultado{});
    CHECK(suma_segura(INT_MIN, -1) == Resultado{});
    CHECK(suma_segura(INT_MAX, -1) == Resultado{2147483646});
}

TEST_CASE("media-sin-desbordar") {
    CHECK(media(1, 2) == 1);
    CHECK(media(2, 1) == 2);
    CHECK(media(INT_MAX, 2147483645) == 2147483646);
}

TEST_CASE("absoluto-del-minimo") {
    CHECK(valor_absoluto(-7) == 7u);
    CHECK(valor_absoluto(9) == 9u);
    CHECK(valor_absoluto(INT_MIN) == 2147483648u);
}

TEST_CASE("desplazar-de-mas") {
    CHECK(desplaza(1, 3) == 8u);
    CHECK(desplaza(1, 32) == 0u);
    CHECK(desplaza(5, 40) == 0u);
}

TEST_CASE("leer-desalineado") {
    Bytes b;
    // Los bytes 01 12 23 34 forman 0x34231201 en una máquina little-endian.
    CHECK(leer_u32(b.datos.data(), 0) == 0x34231201u);
    CHECK(leer_u32(b.datos.data(), 1) == 0x45342312u);
    CHECK(leer_u32(b.datos.data(), 3) == 0x67564534u);
}

}

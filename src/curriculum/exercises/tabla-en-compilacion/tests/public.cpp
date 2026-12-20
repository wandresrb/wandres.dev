#include "doctest.h"
#include "solution.hpp"

#include <cstdint>
#include <string>
#include <type_traits>

namespace {

// ¿Se puede evaluar F() como constante? El resultado se usa como argumento de una plantilla: si no
// es constante, esta condición es falsa (y el test falla) en lugar de no compilar.
template <auto F>
concept EsConstante = requires { typename std::integral_constant<int, (F(), 0)>; };

constexpr auto crc_de_prueba = [] { return crc32("123456789"); };
constexpr auto tabla_de_prueba = [] { return crear_tabla()[1]; };

}  // namespace

TEST_SUITE("cpp-constexpr") {

TEST_CASE("crc-conocido") {
    CHECK(crc32("123456789") == 0xcbf43926u);
    CHECK(TABLA[1] == 0x77073096u);
    CHECK(TABLA[255] == 0x2d02ef8du);
}

TEST_CASE("se-calcula-al-compilar") {
    CHECK(EsConstante<crc_de_prueba>);
    CHECK(EsConstante<tabla_de_prueba>);
}

}

TEST_SUITE("cpp-paquetes-variadicos") {

TEST_CASE("plegar-por-la-izquierda") {
    CHECK(suma(1, 2, 3) == 6);
    CHECK(suma() == 0);
    CHECK(resta(10, 3, 2) == 5);  // (10 - 3) - 2
    CHECK(resta() == 0);
}

TEST_CASE("separador-solo-entre-medias") {
    CHECK(une("-", 1, 2, 3) == "1-2-3");
    CHECK(une("-", 7) == "7");
    CHECK(une("-") == "");
}

TEST_CASE("todos-y-vacio") {
    CHECK(todos_positivos(1, 2, 3));
    CHECK_FALSE(todos_positivos(1, -2, 3));
    CHECK(todos_positivos());  // sin argumentos, verdadero
}

}

#include "doctest.h"
#include "solution.hpp"

#include <optional>
#include <stdexcept>
#include <string>
#include <vector>

namespace doctest {
template <> struct StringMaker<Fallo> {
    static String convert(const Fallo& f) {
        switch (f) {
            case Fallo::vacio: return "vacio";
            case Fallo::no_numero: return "no_numero";
            case Fallo::negativo: return "negativo";
        }
        return "?";
    }
};
template <> struct StringMaker<std::optional<int>> {
    static String convert(const std::optional<int>& v) {
        return v ? std::to_string(*v).c_str() : "nada";
    }
};
}

using Lote = std::vector<Asiento>;
using Monto = std::optional<int>;

TEST_SUITE("cpp-garantias-de-excepcion") {

TEST_CASE("lote-bien") {
    Libro libro;
    libro.aplicar(Lote{{"ana", 10}, {"beto", 20}, {"ana", 5}});
    CHECK(libro.saldo("ana") == 15);
    CHECK(libro.saldo("beto") == 20);
    CHECK(libro.cuantos() == 3);
}

TEST_CASE("lote-rechazado-no-deja-rastro") {
    Libro libro;
    libro.aplicar(Lote{{"ana", 10}});
    // auditar rechaza el asiento de beto (5000): el libro queda como estaba antes del lote.
    CHECK_THROWS_AS(libro.aplicar(Lote{{"ana", 20}, {"beto", 5000}, {"cata", 1}}), std::runtime_error);
    CHECK(libro.saldo("ana") == 10);
    CHECK(libro.saldo("beto") == 0);
    CHECK(libro.cuantos() == 1);
    CHECK(libro.ultimo("ana") == Monto{10});
}

}

TEST_SUITE("cpp-expected-y-optional") {

TEST_CASE("lee-bien") {
    auto ana = leer_asiento("ana 12");
    REQUIRE(ana.has_value());
    CHECK(ana->cuenta == "ana");
    CHECK(ana->monto == 12);

    auto beto = leer_asiento("beto 0");
    REQUIRE(beto.has_value());
    CHECK(beto->cuenta == "beto");
    CHECK(beto->monto == 0);
}

TEST_CASE("razon-del-fallo") {
    auto no_numero = leer_asiento("ana 12x");
    REQUIRE_FALSE(no_numero.has_value());
    CHECK(no_numero.error() == Fallo::no_numero);

    auto negativo = leer_asiento("ana -3");
    REQUIRE_FALSE(negativo.has_value());
    CHECK(negativo.error() == Fallo::negativo);

    auto sin_monto = leer_asiento("ana");
    REQUIRE_FALSE(sin_monto.has_value());
    CHECK(sin_monto.error() == Fallo::vacio);
}

TEST_CASE("ultimo") {
    Libro libro;
    libro.aplicar(Lote{{"ana", 1}, {"beto", 2}, {"ana", 3}});
    CHECK(libro.ultimo("ana") == Monto{3});
    CHECK(libro.ultimo("beto") == Monto{2});
    CHECK(libro.ultimo("cata") == Monto{});
}

}

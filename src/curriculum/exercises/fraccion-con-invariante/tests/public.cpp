#include "doctest.h"
#include "solution.hpp"

#include <algorithm>
#include <set>
#include <stdexcept>
#include <string>
#include <vector>

namespace {

// La fracción como texto "num/den": así el mensaje de un fallo se lee.
std::string texto(const Fraccion& f) {
    return std::to_string(f.num()) + "/" + std::to_string(f.den());
}

// "<", "=" o ">" según cómo se ordena a respecto de b.
std::string orden(const Fraccion& a, const Fraccion& b) {
    auto c = a <=> b;
    return c < 0 ? "<" : c > 0 ? ">" : "=";
}

}  // namespace

TEST_SUITE("cpp-constructor-e-invariante") {

TEST_CASE("reduce") {
    CHECK(texto(Fraccion(2, 4)) == "1/2");
    CHECK(texto(Fraccion(6, -8)) == "-3/4");
    CHECK(texto(Fraccion(-3, -6)) == "1/2");
    CHECK(texto(Fraccion(0, 5)) == "0/1");
}

TEST_CASE("denominador-cero") {
    CHECK_THROWS_AS(Fraccion(1, 0), std::invalid_argument);
}

TEST_CASE("suma-reducida") {
    CHECK(texto(Fraccion(1, 2) + Fraccion(1, 3)) == "5/6");
    CHECK(texto(Fraccion(1, 2) + Fraccion(1, 2)) == "1/1");
    CHECK(texto(Fraccion(1, 6) + Fraccion(1, 3)) == "1/2");
}

TEST_CASE("igualdad-por-valor") {
    CHECK(Fraccion(2, 4) == Fraccion(1, 2));
    CHECK(Fraccion(1, -2) == Fraccion(-1, 2));
    CHECK_FALSE(Fraccion(1, 2) == Fraccion(1, 3));
}

}

TEST_SUITE("cpp-igualdad-y-orden") {

TEST_CASE("orden-por-valor") {
    CHECK(orden(Fraccion(1, 2), Fraccion(1, 3)) == ">");
    CHECK(orden(Fraccion(1, 3), Fraccion(1, 2)) == "<");
    CHECK(orden(Fraccion(2, 4), Fraccion(1, 2)) == "=");
    CHECK(orden(Fraccion(-1, 2), Fraccion(1, 3)) == "<");
}

TEST_CASE("ordenar-y-contar") {
    std::vector<Fraccion> v{Fraccion(1, 2), Fraccion(1, 3), Fraccion(3, 4), Fraccion(-1, 5)};
    std::sort(v.begin(), v.end());
    std::string ordenadas;
    for (const Fraccion& f : v) ordenadas += (ordenadas.empty() ? "" : " ") + texto(f);
    CHECK(ordenadas == "-1/5 1/3 1/2 3/4");

    std::set<Fraccion> distintas{Fraccion(1, 2), Fraccion(2, 4), Fraccion(1, 3)};
    CHECK(distintas.size() == 2);
}

}

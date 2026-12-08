#include "doctest.h"
#include "solution.hpp"

#include <string>

namespace {

// nombre_de devuelve un string_view; se compara como std::string.
std::string nombre(Color c) { return std::string(nombre_de(c)); }

}  // namespace

TEST_SUITE("cpp-reflexion") {

TEST_CASE("punto") {
    Punto p;
    CHECK(pon(p, "x", "3"));
    CHECK(pon(p, "y", "4"));
    CHECK(a_texto(p) == "x=3 y=4");
    CHECK(p.x == 3);
    CHECK(p.y == 4);
}

TEST_CASE("persona") {
    Persona q;
    CHECK(pon(q, "nombre", "ana"));
    CHECK(pon(q, "edad", "30"));
    CHECK(pon(q, "ciudad", "cali"));
    CHECK(a_texto(q) == "nombre=ana edad=30 ciudad=cali");
}

TEST_CASE("campo-que-no-existe") {
    Punto p;
    CHECK_FALSE(pon(p, "z", "1"));
    CHECK(a_texto(p) == "x=0 y=0");
}

TEST_CASE("colores") {
    CHECK(nombre(Color::rojo) == "rojo");
    CHECK(nombre(Color::azul) == "azul");
    CHECK(nombre(static_cast<Color>(7)) == "<sin nombre>");
}

}

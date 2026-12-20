#include "doctest.h"
#include "solution.hpp"

#include <string>

TEST_SUITE("cpp-modulos") {

TEST_CASE("orden-del-ejemplo") {
    Grafo g;
    g.modulo("protocolo", {"texto"});
    g.modulo("red", {"protocolo"});
    g.modulo("app", {"red", "texto"});
    CHECK(g.orden() == "texto protocolo red app");
}

TEST_CASE("tandas-en-paralelo") {
    Grafo g;
    g.modulo("a", {"b", "c"});
    g.modulo("b", {"d"});
    g.modulo("c", {"d"});
    CHECK(g.tandas() == "d | b c | a");
    CHECK(g.orden() == "d b c a");
}

TEST_CASE("recompila-transitivo") {
    Grafo g;
    g.modulo("protocolo", {"texto"});
    g.modulo("red", {"protocolo"});
    g.modulo("app", {"red"});
    g.modulo("util", {});
    CHECK(g.recompila("texto") == "texto protocolo red app");
    CHECK(g.recompila("red") == "red app");
    CHECK(g.recompila("util") == "util");
}

TEST_CASE("un-ciclo-no-tiene-orden") {
    Grafo g;
    g.modulo("a", {"b"});
    g.modulo("b", {"a"});
    g.modulo("c", {});
    CHECK(g.orden() == "ciclo");
    CHECK(g.tandas() == "ciclo");
    CHECK(g.recompila("a") == "ciclo");
}

}

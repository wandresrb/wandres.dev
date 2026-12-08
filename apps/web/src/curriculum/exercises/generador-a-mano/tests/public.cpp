#include "doctest.h"
#include "solution.hpp"

#include <optional>
#include <string>

namespace {

// Una tarea que anota "nombre1", "nombre2", ... en `salida` y cede el turno tras cada paso.
Tarea trabajador(Planificador& plan, std::string& salida, std::string nombre, int pasos) {
    for (int i = 1; i <= pasos; ++i) {
        if (!salida.empty()) salida += ' ';
        salida += nombre + std::to_string(i);
        co_await Ceder{plan};
    }
}

}  // namespace

// testigos_vivos() cuenta los marcos de corrutina vivos que llevan un Testigo.
// Se compara contra lo que había al empezar el test.

TEST_SUITE("cpp-marco-de-corrutina") {

TEST_CASE("rango-entrega-en-orden") {
    Generador<int> g = rango(3, 6);
    REQUIRE(g.siguiente());
    CHECK(g.actual() == 3);
    REQUIRE(g.siguiente());
    CHECK(g.actual() == 4);
    REQUIRE(g.siguiente());
    CHECK(g.actual() == 5);
    CHECK_FALSE(g.siguiente());  // se acabó el rango
}

TEST_CASE("fibonacci-sin-fin") {
    Generador<long> g = fibonacci();
    for (long esperado : {0L, 1L, 1L, 2L, 3L, 5L}) {
        REQUIRE(g.siguiente());
        CHECK(g.actual() == esperado);
    }
}

TEST_CASE("soltar-destruye-el-marco") {
    int antes = testigos_vivos();
    {
        std::optional<Generador<int>> g;
        g.emplace(rango(0, 100));
        REQUIRE(g->siguiente());
        CHECK(g->actual() == 0);
        CHECK(testigos_vivos() - antes == 1);  // la corrutina quedó a medias, con su Testigo
        g.reset();
        CHECK(testigos_vivos() == antes);  // soltar el generador destruye el marco
    }
}

TEST_CASE("letras-sobrevive-a-la-llamada") {
    std::optional<Generador<char>> g;
    {
        // La variable muere mientras el generador sigue vivo: el marco tiene que haber copiado el texto.
        std::string palabra = "una-palabra-bastante-larga-para-el-monton";
        g.emplace(letras(palabra));
    }
    REQUIRE(g->siguiente());
    CHECK(g->actual() == 'u');
    REQUIRE(g->siguiente());
    CHECK(g->actual() == 'n');
    REQUIRE(g->siguiente());
    CHECK(g->actual() == 'a');
}

}

TEST_SUITE("cpp-awaitables") {

TEST_CASE("dos-tareas-se-intercalan") {
    Planificador plan;
    std::string salida;
    plan.encola(trabajador(plan, salida, "a", 2).mango);
    plan.encola(trabajador(plan, salida, "b", 3).mango);
    plan.corre();
    CHECK(salida == "a1 b1 a2 b2 b3");
}

}

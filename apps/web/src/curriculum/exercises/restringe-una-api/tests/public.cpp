#include "doctest.h"
#include "solution.hpp"
#include "tipos.hpp"

#include <string>
#include <vector>

// Ver src/tipos.hpp para SinOrden, Vacio, SoloMenor, CasiLista y ListaPropia.

namespace {

// El valor del menor de dos SoloMenor, o -1 si SoloMenor no es Ordenable: así, un Ordenable
// demasiado exigente hace fallar el test en lugar de impedir que compile.
template <typename T>
int menor_de(const T& a, const T& b) {
    if constexpr (Ordenable<T>) {
        return menor(a, b).v;
    } else {
        return -1;
    }
}

}  // namespace

TEST_SUITE("cpp-restricciones") {

TEST_CASE("ordenable-pide-lo-justo") {
    CHECK(Ordenable<int>);
    CHECK(Ordenable<std::string>);
    CHECK(Ordenable<SoloMenor>);   // basta con `<`: no hace falta `==`
    CHECK_FALSE(Ordenable<SinOrden>);
    CHECK_FALSE(Ordenable<Vacio>);  // su `<` devuelve void
}

TEST_CASE("entero-y-numero") {
    CHECK(Entero<int>);
    CHECK_FALSE(Entero<bool>);
    CHECK_FALSE(Entero<double>);
    CHECK(Numero<int>);
    CHECK(Numero<double>);
    CHECK_FALSE(Numero<bool>);
    CHECK_FALSE(Numero<std::string>);
}

TEST_CASE("contenedor") {
    CHECK(Contenedor<std::vector<int>>);
    CHECK(Contenedor<std::string>);
    CHECK(Contenedor<ListaPropia>);
    CHECK_FALSE(Contenedor<CasiLista>);  // tiene size(), pero no se puede recorrer
    CHECK_FALSE(Contenedor<int>);
}

TEST_CASE("gana-la-mas-restringida") {
    CHECK(describe(7) == "entero");
    CHECK(describe(2.5) == "numero");
    CHECK(describe(true) == "otro");
    CHECK(describe(std::vector<int>{1, 2, 3, 4}) == "contenedor");
    CHECK(describe(ListaPropia{}) == "contenedor");
    CHECK(describe(SinOrden{1}) == "otro");
    CHECK(describe(CasiLista{}) == "otro");
}

TEST_CASE("menor-usa-solo-menor-que") {
    CHECK(menor(3, 2) == 2);
    CHECK(menor(2, 3) == 2);
    CHECK(menor_de(SoloMenor{9}, SoloMenor{4}) == 4);
    CHECK(menor_de(SoloMenor{4}, SoloMenor{9}) == 4);
}

TEST_CASE("cuanto-pregunta-en-compilacion") {
    CHECK(cuanto(std::string("hola")) == 4);
    CHECK(cuanto(std::vector<int>{1, 2, 3, 4}) == 4);
    CHECK(cuanto(CasiLista{}) == 3);
    CHECK(cuanto(7) == 1);
    CHECK(cuanto(SinOrden{1}) == 1);
}

}

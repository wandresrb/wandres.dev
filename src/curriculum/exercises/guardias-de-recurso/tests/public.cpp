#include "doctest.h"
#include "solution.hpp"

#include <stdexcept>
#include <string>

// sistema::estado().bitacora anota los pasos: "a1" abre el recurso 1, "c1" lo cierra, "doble" es un
// cierre repetido. sistema::estado().abiertos son los recursos que siguen abiertos.
// Cada test empieza con la bitácora en blanco.

TEST_SUITE("cpp-orden-de-destruccion") {

TEST_CASE("sin-fallo") {
    sistema::reiniciar();
    trabajo(3, 0);
    CHECK(sistema::estado().bitacora == "a1 a2 a3 c3 c2 c1");  // se cierra al revés de como se abrió
    CHECK(sistema::estado().abiertos.size() == 0);
}

}

TEST_SUITE("cpp-raii") {

TEST_CASE("fallo-a-medias") {
    sistema::reiniciar();
    CHECK_THROWS_AS(trabajo(3, 2), std::runtime_error);
    CHECK(sistema::estado().abiertos.size() == 0);
    CHECK(sistema::estado().bitacora == "a1 a2 c2 c1");
}

TEST_CASE("retiro-que-falla-se-deshace") {
    sistema::reiniciar();
    int saldo = 100;
    CHECK_THROWS_AS(retirar(saldo, 30, true), std::runtime_error);
    CHECK(saldo == 100);
}

TEST_CASE("retiro-bien") {
    sistema::reiniciar();
    int saldo = 100;
    retirar(saldo, 30, false);
    CHECK(saldo == 70);
}

}

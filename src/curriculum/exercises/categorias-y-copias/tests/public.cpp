#include "doctest.h"
#include "solution.hpp"

#include <string>
#include <utility>

// Rastro cuenta sus copias y movimientos en contador(). Cada test lo pone en cero.

TEST_SUITE("cpp-categoria-de-valor") {

TEST_CASE("tres-sobrecargas") {
    Rastro nombre(1);
    const Rastro fijo(2);
    CHECK(que_es(nombre) == "lvalue");
    CHECK(que_es(fijo) == "const");
    CHECK(que_es(Rastro(3)) == "rvalue");
    CHECK(que_es(std::move(nombre)) == "rvalue");
}

TEST_CASE("pasar-un-rvalue") {
    CHECK(pasa(Rastro(1)) == "rvalue");
}

TEST_CASE("guardar-sin-copiar") {
    contador() = Contador{};
    Almacen almacen;

    Rastro nombre(1);
    almacen.poner(nombre);
    CHECK(contador().copias == 1);  // un nombre se copia

    int copias_antes = contador().copias;
    almacen.poner(Rastro(2));
    CHECK(contador().copias - copias_antes == 0);  // un temporal se mueve, no se copia

    CHECK(almacen.tamano() == 2);
}

TEST_CASE("mayor-de-temporales") {
    // Los dos argumentos son temporales: el resultado tiene que seguir vivo aquí.
    // Corre con AddressSanitizer: una referencia colgante aborta el programa.
    const Rastro& primero = mayor(Rastro(3), Rastro(9));
    CHECK(primero.valor() == 9);
    const Rastro& segundo = mayor(Rastro(9), Rastro(3));
    CHECK(segundo.valor() == 9);
}

}

TEST_SUITE("cpp-elision-de-copia") {

TEST_CASE("crear-sin-mover") {
    contador() = Contador{};
    Rastro r = crea(5);
    CHECK(r.valor() == 5);
    CHECK(contador().copias == 0);
    CHECK(contador().movimientos == 0);
}

}

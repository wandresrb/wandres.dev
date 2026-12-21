#include "doctest.h"
#include "solution.hpp"

#include <string>

namespace {

// Cada test empieza con las cuentas de Rastro y de pilas creadas en cero.
void reinicia() {
    Pila<int>::reinicia_creadas();
    Pila<std::string>::reinicia_creadas();
    Pila<Rastro>::reinicia_creadas();
    cuentas() = Cuentas{};
}

}  // namespace

// cuentas() lleva las copias y los movimientos de Rastro.

TEST_SUITE("cpp-instanciacion") {

TEST_CASE("cada-instancia-cuenta") {
    reinicia();
    Pila<int> a;
    Pila<int> b;
    Pila<std::string> c;
    CHECK(Pila<int>::creadas() == 2);
    CHECK(Pila<std::string>::creadas() == 1);
    CHECK(Pila<Rastro>::creadas() == 0);
}

TEST_CASE("sirve-para-varios-tipos") {
    reinicia();
    Pila<int> enteros;
    enteros.push(3);
    enteros.push(4);
    CHECK(enteros.pop() == 4);

    Pila<std::string> textos;
    textos.push("hola");
    CHECK(textos.pop() == "hola");
}

}

TEST_SUITE("cpp-reenvio-perfecto") {

TEST_CASE("un-temporal-no-se-copia") {
    reinicia();
    Pila<Rastro> pila;
    pila.push(Rastro("ana"));
    CHECK(cuentas().copias == 0);
    CHECK(cuentas().movimientos == 1);
    CHECK(pila.tam() == 1);
}

TEST_CASE("un-lvalue-se-copia") {
    reinicia();
    Pila<Rastro> pila;
    Rastro r("ana");
    pila.push(r);
    CHECK(r.nombre == "ana");  // el original sigue intacto
    CHECK(cuentas().copias == 1);
    CHECK(cuentas().movimientos == 0);
}

TEST_CASE("emplace-en-su-sitio") {
    reinicia();
    Pila<Rastro> pila;
    pila.emplace("ana");
    CHECK(cuentas().copias == 0);
    CHECK(cuentas().movimientos == 0);
    CHECK(pila.pop().nombre == "ana");
}

TEST_CASE("emplace-con-dos-argumentos") {
    reinicia();
    Pila<Rastro> pila;
    CHECK(pila.emplace(3, 'x').nombre == "xxx");
    CHECK(cuentas().copias == 0);
    CHECK(cuentas().movimientos == 0);
}

TEST_CASE("pop-mueve") {
    reinicia();
    Pila<Rastro> pila;
    pila.emplace("ana");
    CHECK(pila.pop().nombre == "ana");
    CHECK(cuentas().copias == 0);
    CHECK(cuentas().movimientos == 1);
    CHECK(pila.tam() == 0);
}

TEST_CASE("fabrica-respeta-al-lvalue") {
    reinicia();
    Rastro r("ana");
    Caja c = fabrica<Caja>(r);
    CHECK(r.nombre == "ana");
    CHECK(c.r.nombre == "ana");
    CHECK(cuentas().copias == 1);
    CHECK(cuentas().movimientos == 0);
}

TEST_CASE("fabrica-mueve-al-rvalue") {
    reinicia();
    Caja c = fabrica<Caja>(Rastro("ana"));
    CHECK(c.r.nombre == "ana");
    CHECK(cuentas().copias == 0);
    CHECK(cuentas().movimientos == 1);
}

}

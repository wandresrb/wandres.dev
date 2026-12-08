#include "doctest.h"
#include "solution.hpp"

#include <cstddef>
#include <utility>
#include <vector>

// Cada test empieza con la cuenta de memoria en cero.
// memoria::estado() dice cuántos bloques siguen vivos, cuántas reservas hubo
// y cuántas veces se devolvió un bloque que ya no existía (invalidas).

TEST_SUITE("cpp-regla-de-cero-y-cinco") {

TEST_CASE("copia-independiente") {
    memoria::reinicia();
    Buffer a(3);
    a[0] = 7;
    Buffer b(a);
    b[0] = 9;
    CHECK(a[0] == 7);
    CHECK(b[0] == 9);
    CHECK(memoria::estado().reservas == 2);
}

TEST_CASE("copia-sin-liberar-dos-veces") {
    memoria::reinicia();
    {
        Buffer a(2);
        Buffer b(a);
    }
    CHECK(memoria::estado().invalidas == 0);
    CHECK(memoria::estado().vivos.size() == 0);
}

TEST_CASE("asignar-copia") {
    memoria::reinicia();
    Buffer a(2);
    Buffer b(3);
    a[0] = 4;
    b = a;
    CHECK(b.size() == 2);
    CHECK(b[0] == 4);
    CHECK(memoria::estado().vivos.size() == 2);
}

TEST_CASE("asignarse-a-si-mismo") {
    memoria::reinicia();
    Buffer a(2);
    a[0] = 4;
    Buffer& mismo = a;
    a = mismo;
    CHECK(a[0] == 4);
    a = std::move(mismo);
    CHECK(a.size() == 2);
    CHECK(a[0] == 4);
}

TEST_CASE("declarar-el-movimiento") {
    memoria::reinicia();
    Buffer a(3);
    Buffer b(std::move(a));
    // Mover no reserva memoria nueva: solo se reservó el bloque de `a`.
    CHECK(memoria::estado().reservas == 1);
}

}

TEST_SUITE("cpp-mover-recursos") {

TEST_CASE("mover-vacia-el-origen") {
    memoria::reinicia();
    Buffer a(3);
    a[1] = 5;
    Buffer b(std::move(a));
    CHECK(a.size() == 0);
    CHECK(b.size() == 3);
    CHECK(b[1] == 5);
}

TEST_CASE("mover-no-libera-dos-veces") {
    memoria::reinicia();
    {
        Buffer a(2);
        Buffer b(std::move(a));
    }
    CHECK(memoria::estado().invalidas == 0);
    CHECK(memoria::estado().vivos.size() == 0);
}

TEST_CASE("asignar-suelta-lo-propio") {
    memoria::reinicia();
    Buffer a(2);
    Buffer b(3);
    b = std::move(a);
    // El bloque de 3 que tenía `b` se liberó: queda uno solo vivo.
    CHECK(memoria::estado().vivos.size() == 1);
    CHECK(a.size() == 0);
    CHECK(b.size() == 2);
}

TEST_CASE("el-vector-mueve-al-crecer") {
    memoria::reinicia();
    {
        std::vector<Buffer> v;
        for (int i = 0; i < 100; ++i) v.emplace_back(4);
    }
    // Una reserva por búfer: si el vector copiara al crecer, serían más.
    CHECK(memoria::estado().reservas == 100);
}

}

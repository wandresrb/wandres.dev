#include "doctest.h"
#include "solution.hpp"

#include <memory>
#include <optional>
#include <string>

namespace doctest {
template <> struct StringMaker<std::optional<int>> {
    static String convert(const std::optional<int>& v) {
        return v ? std::to_string(*v).c_str() : "vacía";
    }
};
}

using Valor = std::optional<int>;

namespace {

// Dos hilos de mentira (ver src/sim.hpp): el modelo solo necesita saber quién corre cada operación.
struct Cola {
    ColaSpsc cola;

    explicit Cola(std::size_t capacidad) : cola(capacidad) { sim::mundo() = sim::Mundo{}; }

    // Corre como productor. false si la cola está llena.
    bool pone(int x) {
        sim::mundo().hilo = sim::productor;
        return cola.poner(x);
    }

    // Corre como consumidor. Sin valor si la cola está vacía.
    Valor saca() {
        sim::mundo().hilo = sim::consumidor;
        int x = 0;
        if (!cola.sacar(x)) return std::nullopt;
        return x;
    }

    // Celdas que el productor reescribió sin saber que el consumidor ya las leyó.
    int pisadas() const { return sim::mundo().pisadas; }
};

}  // namespace

TEST_SUITE("cpp-orden-de-memoria") {

TEST_CASE("un-valor") {
    Cola c(2);
    CHECK(c.pone(7));
    CHECK(c.saca() == Valor{7});
    CHECK(c.saca() == Valor{});
}

TEST_CASE("caben-exactamente") {
    Cola c(2);
    CHECK(c.pone(1));
    CHECK(c.pone(2));
    CHECK_FALSE(c.pone(3));  // llena: caben exactamente dos
    CHECK(c.saca() == Valor{1});
    CHECK(c.pone(3));
    CHECK_FALSE(c.pone(4));
    CHECK(c.saca() == Valor{2});
    CHECK(c.saca() == Valor{3});
    CHECK(c.saca() == Valor{});
}

TEST_CASE("da-la-vuelta") {
    Cola c(2);
    for (int i = 1; i <= 5; ++i) {
        CHECK(c.pone(i));
        CHECK(c.saca() == Valor{i});
    }
}

TEST_CASE("sin-pisar") {
    Cola c(1);
    for (int i = 1; i <= 3; ++i) {
        CHECK(c.pone(i));
        CHECK(c.saca() == Valor{i});
    }
    CHECK(c.pisadas() == 0);
}

}

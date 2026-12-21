#include "doctest.h"
#include "solution.hpp"

#include <functional>
#include <stdexcept>
#include <string>

namespace {

// Lo que el manejador de violaciones anota: cuántas hubo y la última, como
// "tipo:texto:semantica" (y ":excepcion" si el predicado lanzó).
struct Registro {
    int violaciones = 0;
    std::string ultima = "-";

    Manejador manejador() {
        return [this](const Violacion& v) {
            ++violaciones;
            ultima = nombre(v.tipo) + ":" + v.texto + ":" + nombre(v.semantica) +
                     (v.por_excepcion ? ":excepcion" : "");
        };
    }

    static std::string nombre(Tipo t) {
        switch (t) {
            case Tipo::pre: return "pre";
            case Tipo::post: return "post";
            case Tipo::afirma: return "afirma";
        }
        return "?";
    }
    static std::string nombre(Semantica s) {
        switch (s) {
            case Semantica::ignore: return "ignore";
            case Semantica::observe: return "observe";
            case Semantica::enforce: return "enforce";
            case Semantica::quick_enforce: return "quick_enforce";
        }
        return "?";
    }
};

// Un predicado siempre falso que cuenta cuántas veces se evaluó.
struct Falso {
    int evaluados = 0;
    bool operator()() {
        ++evaluados;
        return false;
    }
};

// Un predicado que lanza al evaluarse.
struct Lanza {
    int evaluados = 0;
    bool operator()() {
        ++evaluados;
        throw std::runtime_error("sin conexión");
    }
};

}  // namespace

// Terminar el programa es lanzar Terminacion.

TEST_SUITE("cpp-contratos") {

TEST_CASE("ignore") {
    Registro r;
    Falso falso;
    comprueba(Semantica::ignore, Tipo::afirma, "falso", r.manejador(), std::ref(falso));
    CHECK(falso.evaluados == 0);  // ignore ni siquiera evalúa el predicado
    Pila pila(Semantica::ignore, r.manejador());
    CHECK(pila.sacar() == -1);
    CHECK(pila.tam() == 0);
    CHECK(r.violaciones == 0);
    CHECK(r.ultima == "-");
}

TEST_CASE("observe") {
    Registro r;
    Falso falso;
    comprueba(Semantica::observe, Tipo::afirma, "falso", r.manejador(), std::ref(falso));
    CHECK(falso.evaluados == 1);
    Pila pila(Semantica::observe, r.manejador());
    CHECK(pila.sacar() == -1);  // la pila está vacía: avisa y sigue
    CHECK(r.violaciones == 2);
    CHECK(r.ultima == "pre:no-vacia:observe");
    pila.poner(5);
    CHECK(pila.sacar() == 5);
}

TEST_CASE("enforce") {
    Registro r;
    Falso falso;
    auto predicado = std::ref(falso);
    CHECK_THROWS_AS(comprueba(Semantica::enforce, Tipo::afirma, "falso", r.manejador(), predicado),
                    Terminacion);
    CHECK(falso.evaluados == 1);
    CHECK(r.violaciones == 1);
    CHECK(r.ultima == "afirma:falso:enforce");
    Pila pila(Semantica::enforce, r.manejador());
    CHECK_THROWS_AS(pila.sacar(), Terminacion);
    CHECK(r.violaciones == 2);
    CHECK(r.ultima == "pre:no-vacia:enforce");
}

TEST_CASE("quick-enforce") {
    Registro r;
    Falso falso;
    auto predicado = std::ref(falso);
    CHECK_THROWS_AS(
        comprueba(Semantica::quick_enforce, Tipo::afirma, "falso", r.manejador(), predicado),
        Terminacion);
    CHECK(falso.evaluados == 1);
    CHECK(r.violaciones == 0);  // termina sin llamar al manejador
    CHECK(r.ultima == "-");
    Pila pila(Semantica::quick_enforce, r.manejador());
    CHECK_THROWS_AS(pila.sacar(), Terminacion);
    CHECK(r.violaciones == 0);
    CHECK(r.ultima == "-");
}

TEST_CASE("predicado-que-lanza") {
    Registro r;
    Lanza lanza;
    auto predicado = std::ref(lanza);
    CHECK_NOTHROW(comprueba(Semantica::observe, Tipo::afirma, "lanza", r.manejador(), predicado));
    CHECK(r.violaciones == 1);
    CHECK(r.ultima == "afirma:lanza:observe:excepcion");
    CHECK_THROWS_AS(comprueba(Semantica::enforce, Tipo::afirma, "lanza", r.manejador(), predicado),
                    Terminacion);
    CHECK(r.violaciones == 2);
    CHECK(r.ultima == "afirma:lanza:enforce:excepcion");
}

TEST_CASE("pila-llena") {
    Registro r;
    Pila pila(Semantica::observe, r.manejador());
    for (int x = 1; x <= 4; ++x) pila.poner(x);  // la capacidad es 3
    CHECK(pila.tam() == 3);
    CHECK(r.violaciones == 1);
    CHECK(r.ultima == "pre:no-llena:observe");
    CHECK(pila.sacar() == 3);
    CHECK(pila.sacar() == 2);
    CHECK(pila.sacar() == 1);
    CHECK(pila.sacar() == -1);
}

TEST_CASE("pila-bien") {
    Registro r;
    Pila pila(Semantica::enforce, r.manejador());
    pila.poner(7);
    pila.poner(8);
    CHECK(pila.sacar() == 8);
    CHECK(pila.tam() == 1);
    CHECK(r.violaciones == 0);
    CHECK(r.ultima == "-");
}

}

TEST_SUITE("cpp-seguridad-al-recompilar") {

TEST_CASE("endurecido") {
    // leer(i) exige i < tam() con quick_enforce, sea cual sea la semántica de la pila.
    Registro r;
    Pila ignora(Semantica::ignore, r.manejador());
    ignora.poner(4);
    CHECK(ignora.leer(0) == 4);
    CHECK_THROWS_AS(ignora.leer(1), Terminacion);
    CHECK(ignora.tam() == 1);
    CHECK(r.violaciones == 0);

    Pila observa(Semantica::observe, r.manejador());
    observa.poner(6);
    CHECK_THROWS_AS(observa.leer(3), Terminacion);
    CHECK(r.violaciones == 0);
}

}

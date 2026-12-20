#include "doctest.h"
#include "solution.hpp"

#include <functional>
#include <string>
#include <vector>

namespace doctest {
template <> struct StringMaker<std::vector<int>> {
    static String convert(const std::vector<int>& v) {
        std::string s = "[";
        for (size_t i = 0; i < v.size(); ++i) s += (i ? ", " : "") + std::to_string(v[i]);
        return (s + "]").c_str();
    }
};
}

using Valores = std::vector<int>;

namespace {

// Una cola y un "otro hilo" de mentira (ver src/sim.hpp). El otro hilo no corre solo:
// sus pasos se dejan preparados y corren en un punto exacto.
struct Escenario {
    ColaAcotada cola;
    Valores salidas;  // lo que sacó el otro hilo

    explicit Escenario(std::size_t capacidad) : cola(capacidad) { sim::plan() = sim::Plan{}; }

    // Cuando alguien se queda esperando en un wait, el otro hilo saca un valor.
    void luego_saca() {
        sim::plan().al_esperar.push_back([this] { salidas.push_back(cola.sacar()); });
    }
    // Cuando alguien se queda esperando en un wait, el otro hilo pone x.
    void luego_pone(int x) {
        sim::plan().al_esperar.push_back([this, x] { cola.poner(x); });
    }
    // En cuanto alguien suelta el cerrojo, el otro hilo pone x.
    void entre_pone(int x) {
        sim::plan().al_soltar.push_back([this, x] { cola.poner(x); });
    }
    // El próximo wait vuelve sin que nadie haya avisado.
    void despertar_en_falso() { sim::plan().despertar_en_falso = true; }

    // Una operación que nadie puede completar: un programa real se quedaría colgado.
    bool se_atasca(const std::function<void()>& operacion) {
        bool atascado = false;
        try {
            operacion();
        } catch (const sim::Atascado&) {
            atascado = true;
        }
        if (sim::plan().atascado) {
            sim::plan().atascado = false;
            atascado = true;
        }
        sim::plan().al_esperar.clear();
        return atascado;
    }
};

}  // namespace

TEST_SUITE("cpp-variable-de-condicion") {

TEST_CASE("en-orden") {
    Escenario e(3);
    e.cola.poner(1);
    e.cola.poner(2);
    CHECK(e.cola.tam() == 2);
    CHECK(e.cola.sacar() == 1);
    CHECK(e.cola.sacar() == 2);
    CHECK(e.cola.tam() == 0);
}

TEST_CASE("llena-espera-a-que-saquen") {
    Escenario e(1);
    e.cola.poner(1);
    e.luego_saca();
    e.cola.poner(2);  // la cola está llena: espera, y el otro hilo saca el 1
    CHECK(e.salidas == Valores{1});
    CHECK(e.cola.tam() == 1);
    CHECK(e.cola.sacar() == 2);
}

TEST_CASE("vacia-espera-a-que-pongan") {
    Escenario e(1);
    e.luego_pone(7);
    CHECK(e.cola.sacar() == 7);  // la cola está vacía: espera, y el otro hilo pone el 7
    CHECK(e.cola.tam() == 0);
}

TEST_CASE("despertar-falso-vuelve-a-mirar") {
    Escenario e(1);
    e.cola.poner(1);
    e.despertar_en_falso();
    e.luego_saca();
    // El primer wait vuelve sin que nadie avise y la cola sigue llena: hay que volver a esperar.
    e.cola.poner(2);
    CHECK(e.cola.tam() == 1);
    CHECK(e.salidas == Valores{1});
}

TEST_CASE("sin-nadie-que-saque") {
    Escenario e(1);
    e.cola.poner(1);
    CHECK(e.se_atasca([&] { e.cola.poner(2); }));
    CHECK(e.cola.tam() == 1);
}

}

TEST_SUITE("cpp-carrera-de-datos") {

TEST_CASE("nada-entra-entre-comprobar-y-actuar") {
    Escenario e(2);
    e.cola.poner(1);
    e.entre_pone(8);  // al soltarse el cerrojo, el otro hilo mete un 8
    e.luego_saca();
    e.cola.poner(2);
    // La comprobación de "hay sitio" y el push_back tienen que ir bajo el mismo cerrojo.
    CHECK(e.cola.tam() == 2);
    CHECK(e.salidas == Valores{1});
}

TEST_CASE("todo-con-cerrojo") {
    Escenario e(2);
    e.cola.poner(1);
    CHECK(e.cola.tam() == 1);
    CHECK(e.cola.sacar() == 1);
    CHECK(sim::plan().sin_cerrojo == 0);
}

}

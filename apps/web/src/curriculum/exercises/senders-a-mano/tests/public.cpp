#include "doctest.h"
#include "solution.hpp"

#include <memory>
#include <stdexcept>
#include <string>
#include <vector>

namespace {

// Cada paso de las cadenas anota en un registro lo que hizo, para ver el orden en que corre todo.
using Log = std::shared_ptr<std::vector<std::string>>;

Log nuevo_log() { return std::make_shared<std::vector<std::string>>(); }

std::string une(const std::vector<std::string>& v) {
    std::string s;
    for (const auto& x : v) s += (s.empty() ? "" : " ") + x;
    return s.empty() ? "-" : s;
}

// Cómo terminó una operación: "valor=7", "error=mal" o "parada".
std::string final_de(const Resultado& r) {
    switch (r.canal) {
        case Resultado::Canal::valor: return "valor=" + std::to_string(r.valor);
        case Resultado::Canal::error: return "error=" + r.error;
        case Resultado::Canal::parada: return "parada";
    }
    return "?";
}

// Funciones que se pasan a then, upon_error y let_value.
auto dobla(Log log) {
    return [log](int x) {
        log->push_back("dobla" + std::to_string(x));
        return x * 2;
    };
}
auto suma1(Log log) {
    return [log](int x) {
        log->push_back("suma" + std::to_string(x));
        return x + 1;
    };
}
auto falla(Log log) {
    return [log](int) -> int {
        log->push_back("falla");
        throw std::runtime_error("mal");
    };
}
auto recoge(Log log) {
    return [log](std::string e) {
        log->push_back("recoge:" + e);
        return -1;
    };
}

// Anota "descrito" (el sender ya está armado y no ha corrido nada), corre y devuelve
// lo que pasó en orden, seguido de cómo terminó.
template <typename S>
std::string corre(const S& s, const Log& log) {
    log->push_back("descrito");
    Resultado r = sync_wait(s);
    return une(*log) + " " + final_de(r);
}

// Un receptor que solo cuenta cómo terminó la operación.
struct Contador {
    int* valores;
    int* errores;
    int* paradas;
    void set_value(int) { ++*valores; }
    void set_error(std::string) { ++*errores; }
    void set_stopped() { ++*paradas; }
};

}  // namespace

TEST_SUITE("cpp-senders") {

TEST_CASE("just") {
    auto log = nuevo_log();
    CHECK(corre(just(7), log) == "descrito valor=7");
}

TEST_CASE("cadena-perezosa") {
    // "descrito" va antes que dobla y suma: armar la cadena no corre nada.
    auto log = nuevo_log();
    CHECK(corre(then(then(just(5), dobla(log)), suma1(log)), log) == "descrito dobla5 suma10 valor=11");
    auto otro = nuevo_log();
    CHECK(corre(then(then(just(0), dobla(otro)), suma1(otro)), otro) == "descrito dobla0 suma0 valor=1");
}

TEST_CASE("error-pasa") {
    auto log = nuevo_log();
    CHECK(corre(then(then(just_error("roto"), dobla(log)), suma1(log)), log) == "descrito error=roto");
}

TEST_CASE("parada-pasa") {
    auto log = nuevo_log();
    CHECK(corre(then(then(just_stopped(), dobla(log)), suma1(log)), log) == "descrito parada");
    auto otro = nuevo_log();
    CHECK(corre(upon_error(just_stopped(), recoge(otro)), otro) == "descrito parada");
}

TEST_CASE("then-que-lanza") {
    auto log = nuevo_log();
    CHECK(corre(then(then(just(3), falla(log)), suma1(log)), log) == "descrito falla error=mal");
}

TEST_CASE("recuperar") {
    auto log = nuevo_log();
    CHECK(corre(then(upon_error(then(just(3), falla(log)), recoge(log)), dobla(log)), log) ==
          "descrito falla recoge:mal dobla-1 valor=-2");
    auto sin_error = nuevo_log();
    CHECK(corre(upon_error(then(just(4), dobla(sin_error)), recoge(sin_error)), sin_error) ==
          "descrito dobla4 valor=8");
}

TEST_CASE("let-value") {
    auto log = nuevo_log();
    auto f = [log](int x) { return then(just(x + 1), dobla(log)); };
    CHECK(corre(then(let_value(just(2), f), suma1(log)), log) == "descrito dobla3 suma6 valor=7");

    auto antes = nuevo_log();
    auto g = [antes](int x) {
        antes->push_back("let");
        return just(x);
    };
    CHECK(corre(let_value(just_error("antes"), g), antes) == "descrito error=antes");

    auto dentro = nuevo_log();
    auto h = [](int) { return just_error("dentro"); };
    CHECK(corre(then(let_value(just(1), h), dobla(dentro)), dentro) == "descrito error=dentro");
}

TEST_CASE("dos-arranques") {
    // Un sender es una descripción: arrancarlo dos veces repite el trabajo entero.
    auto log = nuevo_log();
    auto s = then(just(3), dobla(log));
    Resultado a = sync_wait(s);
    Resultado b = sync_wait(s);
    CHECK(une(*log) == "dobla3 dobla3");
    CHECK(final_de(a) == "valor=6");
    CHECK(final_de(b) == "valor=6");
}

TEST_CASE("conecta-y-arranca") {
    // Nada corre al conectar: solo al llamar a start(). Y hay exactamente un final.
    int valores = 0, errores = 0, paradas = 0;
    auto log = nuevo_log();
    auto s = then(just(4), dobla(log));
    auto operacion = s.connect(Contador{&valores, &errores, &paradas});
    CHECK(une(*log) == "-");
    operacion.start();
    CHECK(une(*log) == "dobla4");
    CHECK(valores == 1);
    CHECK(errores == 0);
    CHECK(paradas == 0);

    int v2 = 0, e2 = 0, p2 = 0;
    auto log2 = nuevo_log();
    auto malo = then(just(-1), falla(log2));
    auto operacion2 = malo.connect(Contador{&v2, &e2, &p2});
    CHECK(une(*log2) == "-");
    operacion2.start();
    CHECK(une(*log2) == "falla");
    CHECK(v2 == 0);
    CHECK(e2 == 1);
    CHECK(p2 == 0);
}

}

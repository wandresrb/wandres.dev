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
template <> struct StringMaker<std::vector<std::string>> {
    static String convert(const std::vector<std::string>& v) {
        std::string s = "[";
        for (size_t i = 0; i < v.size(); ++i) s += (i ? ", " : "") + v[i];
        return (s + "]").c_str();
    }
};
}

using Jugadores = std::vector<Jugador>;
using Nombres = std::vector<std::string>;
using Puntos = std::vector<int>;

TEST_SUITE("cpp-algoritmos-estandar") {

TEST_CASE("los-mejores-con-desempate") {
    Jugadores v{{"ana", 5, 0.5}, {"luz", 9, 0.5}, {"eva", 5, 0.5}};
    CHECK(mejores(v, 2) == Nombres{"luz", "ana"});  // ana y eva empatan: va primero el nombre menor
    CHECK(mejores(v, 9) == Nombres{"luz", "ana", "eva"});
}

TEST_CASE("quitar-acorta-la-lista") {
    Jugadores v{{"ana", 5, 0}, {"luz", 9, 0}, {"eva", 2, 0}};
    CHECK(quita_menores(v, 5) == 1);
    CHECK(v.size() == 2);
    CHECK(mejores(v, 9) == Nombres{"luz", "ana"});
}

TEST_CASE("rango-con-extremos") {
    Jugadores v{{"a", 60, 0}, {"b", 80, 0}, {"c", 70, 0}, {"d", 90, 0}};
    CHECK(cuantos_entre(v, 60, 80) == 3);  // 60 y 80 cuentan
    CHECK(distintos(v) == Puntos{60, 70, 80, 90});
}

TEST_CASE("sumar-decimales") {
    Jugadores v{{"a", 1, 0.5}, {"b", 2, 0.5}, {"c", 3, 0.25}};
    CHECK(suma_bonos(v) == doctest::Approx(1.25));
}

}

TEST_SUITE("cpp-lambdas-y-capturas") {

TEST_CASE("contar-fuera-de-la-lambda") {
    Jugadores v{{"a", 2, 0}, {"b", 3, 0}, {"c", 4, 0}};
    CHECK(cuenta_pares(v) == 2);
}

TEST_CASE("cada-contador-tiene-su-cuenta") {
    std::function<int()> x = hace_contador(10, 2);
    std::function<int()> y = hace_contador(1, 1);
    CHECK(x() == 10);
    CHECK(x() == 12);
    CHECK(y() == 1);  // y no se entera de lo que hizo x
    std::function<int()> z = x;  // z sigue por su cuenta desde donde iba x
    CHECK(x() == 14);
    CHECK(z() == 14);
}

}

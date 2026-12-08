#include "doctest.h"
#include "rastro.hpp"
#include "solution.hpp"

#include <new>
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
using Vector = EnSitio<Rastro, 4>;  // cuatro posiciones

namespace {

// Los valores que guarda, de la primera a la última posición.
Valores ver(Vector& v) {
    Valores salida;
    for (std::size_t i = 0; i < v.size(); ++i) salida.push_back(v[i].v);
    return salida;
}

}  // namespace

// Rastro::vivos cuenta los Rastro que existen: cada construcción suma y cada destrucción resta.
// Se compara siempre contra lo que había al empezar el test.

TEST_SUITE("cpp-biblioteca-de-cpp26") {

TEST_CASE("meter-y-ver") {
    int antes = Rastro::vivos;
    Vector v;
    v.push_back(Rastro(1));
    v.push_back(Rastro(2));
    CHECK(ver(v) == Valores{1, 2});
    CHECK(v.size() == 2);
    CHECK(Rastro::vivos - antes == 2);
}

TEST_CASE("lleno") {
    int antes = Rastro::vivos;
    Vector v;
    for (int x = 1; x <= 4; ++x) v.push_back(Rastro(x));
    CHECK_THROWS_AS(v.push_back(Rastro(5)), std::bad_alloc);
    CHECK(v.try_push_back(Rastro(6)) == nullptr);  // try_push_back avisa sin lanzar
    CHECK(v.size() == 4);
    CHECK(Rastro::vivos - antes == 4);
    CHECK(ver(v) == Valores{1, 2, 3, 4});
}

TEST_CASE("sacar-destruye") {
    int antes = Rastro::vivos;
    Vector v;
    v.push_back(Rastro(1));
    v.push_back(Rastro(2));
    v.pop_back();
    CHECK(Rastro::vivos - antes == 1);
    CHECK(ver(v) == Valores{1});
    v.pop_back();
    CHECK(v.size() == 0);
    CHECK(Rastro::vivos - antes == 0);
}

TEST_CASE("borrar-en-medio") {
    int antes = Rastro::vivos;
    Vector v;
    v.push_back(Rastro(1));
    v.push_back(Rastro(2));
    v.push_back(Rastro(3));
    v.erase(0);
    CHECK(ver(v) == Valores{2, 3});
    CHECK(Rastro::vivos - antes == 2);  // el último, que quedó sobrando, se destruyó
}

TEST_CASE("destruir-todo") {
    int antes = Rastro::vivos;
    {
        Vector v;
        v.push_back(Rastro(1));
        CHECK(v.try_push_back(Rastro(2)) != nullptr);
        CHECK(Rastro::vivos - antes == 2);
    }  // el destructor destruye los elementos que queden
    CHECK(Rastro::vivos == antes);
}

}

#include "doctest.h"
#include "solution.hpp"

#include <string>
#include <utility>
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

using Valores = std::vector<int>;
using Claves = std::vector<std::string>;

TEST_SUITE("cpp-deducing-this") {

TEST_CASE("mete-y-cuenta") {
    Tabla t;
    t.crea("a");
    t.en("a").push_back(1);
    t.en("a").push_back(2);
    CHECK(std::as_const(t).en("a").size() == 2);
}

TEST_CASE("sacar-mueve") {
    Tabla t;
    t.crea("a");
    t.en("a").push_back(1);
    t.en("a").push_back(2);
    // Con std::move(t) en() devuelve una referencia a rvalue: el vector se lleva por movimiento.
    Valores sacado = std::move(t).en("a");
    CHECK(sacado.size() == 2);
    CHECK(std::as_const(t).en("a").size() == 0);
}

}

TEST_SUITE("cpp-biblioteca-de-cpp23") {

TEST_CASE("claves-en-orden") {
    Tabla t;
    t.crea("c");
    t.crea("a");
    t.crea("b");
    t.crea("a");  // repetida: no hace nada
    CHECK(t.claves() == Claves{"a", "b", "c"});
}

TEST_CASE("matriz-por-filas") {
    Matriz m(2, 3);
    m[0, 2] = 7;
    m[1, 0] = 9;
    int leido = std::as_const(m)[0, 2];
    CHECK(leido == 7);
    // Con 2 filas y 3 columnas, m[1, 0] es datos()[3].
    CHECK(m.datos() == Valores{0, 0, 7, 9, 0, 0});
}

}

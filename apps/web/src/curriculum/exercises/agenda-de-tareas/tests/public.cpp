#include "doctest.h"
#include "solution.hpp"

#include <optional>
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
template <> struct StringMaker<std::optional<int>> {
    static String convert(const std::optional<int>& v) {
        return v ? std::to_string(*v).c_str() : "nada";
    }
};
}

using Ids = std::vector<int>;

TEST_SUITE("cpp-elegir-contenedor") {

TEST_CASE("atiende-por-prioridad") {
    Agenda agenda;
    agenda.agrega(1, 5);
    agenda.agrega(2, 9);
    agenda.agrega(3, 7);
    CHECK(agenda.siguiente() == std::optional<int>{2});
    CHECK(agenda.orden() == Ids{3, 1});
    CHECK(agenda.tamano() == 2);
}

TEST_CASE("empates-por-id") {
    Agenda agenda;
    agenda.agrega(7, 5);
    agenda.agrega(3, 5);
    agenda.agrega(5, 5);
    CHECK(agenda.orden() == Ids{3, 5, 7});
    CHECK(agenda.tamano() == 3);
}

TEST_CASE("preguntar-no-inserta") {
    Agenda agenda;
    agenda.agrega(1, 5);
    CHECK_FALSE(agenda.existe(9));
    CHECK(agenda.existe(1));
    CHECK(agenda.tamano() == 1);
    CHECK_FALSE(agenda.quita(9));
}

}

TEST_SUITE("cpp-invalidacion-de-iteradores") {

TEST_CASE("purgar-mientras-se-recorre") {
    Agenda agenda;
    agenda.agrega(1, 1);
    agenda.agrega(2, 9);
    agenda.agrega(3, 2);
    agenda.agrega(4, 8);
    CHECK(agenda.purga(5) == 2);
    CHECK(agenda.orden() == Ids{2, 4});
}

TEST_CASE("purgar-dos-seguidas") {
    Agenda agenda;
    agenda.agrega(1, 1);
    agenda.agrega(2, 1);
    agenda.agrega(3, 9);
    CHECK(agenda.purga(5) == 2);
    CHECK(agenda.orden() == Ids{3});
    CHECK(agenda.tamano() == 1);
}

TEST_CASE("el-puntero-sigue-vivo") {
    Agenda agenda;
    agenda.agrega(1, 5);
    const Tarea* tarea = agenda.busca(1);
    REQUIRE(tarea != nullptr);
    for (int i = 0; i < 2000; ++i) agenda.agrega(100000 + i, 1);
    CHECK(tarea->prioridad == 5);
    agenda.agrega(1, 6);
    CHECK(tarea->prioridad == 6);
}

}

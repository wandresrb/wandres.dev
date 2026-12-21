#include "doctest.h"
#include "solution.hpp"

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

using Registros = std::vector<Registro>;  // Registro es {ruta, ms, estado}
using Milisegundos = std::vector<int>;
using Etiquetas = std::vector<std::string>;

namespace {

// Los fallos tienen estado 500 o más.
Registros ejemplo() {
    return {{"/a", 10, 200}, {"/b", 30, 500}, {"/c", 20, 503}, {"/d", 40, 200}};
}

Milisegundos fallos(const Registros& rs, int n, Contador& c) {
    return primeros_fallos(rs, n, c);
}

// mas_lentas devuelve `auto`: se recorre aquí, después de que la función terminó.
Milisegundos lentas(const Registros& rs, int n) {
    Milisegundos salida;
    for (int ms : mas_lentas(rs, n)) salida.push_back(ms);
    return salida;
}

}  // namespace

TEST_SUITE("cpp-vistas-perezosas") {

TEST_CASE("primeros-fallos") {
    Registros rs = ejemplo();
    Contador c;
    CHECK(fallos(rs, 1, c) == Milisegundos{30});
    CHECK(fallos(rs, 2, c) == Milisegundos{30, 20});
    CHECK(fallos(rs, 9, c) == Milisegundos{30, 20});
}

TEST_CASE("no-examina-todo") {
    // 30 registros: los 5 primeros fallan y los demás van bien.
    Registros rs;
    for (int i = 0; i < 30; ++i) rs.push_back(Registro{"/r" + std::to_string(i), 10 + 7 * i, i < 5 ? 500 : 200});
    Contador c;
    CHECK(fallos(rs, 2, c) == Milisegundos{10, 17});
    CHECK(c.mirados() < static_cast<long>(rs.size()));  // se detuvo en cuanto tuvo los dos
}

TEST_CASE("numeracion-sin-saltos") {
    Registros rs{{"/a", 10, 200}, {"/b", 30, 500}, {"/c", 20, 200}, {"/d", 40, 503}};
    CHECK(numera_fallos(rs) == Etiquetas{"1:/b", "2:/d"});
}

TEST_CASE("sin-fallos") {
    Registros rs{{"/a", 10, 200}};
    Contador c;
    CHECK(fallos(rs, 3, c) == Milisegundos{});
    CHECK(numera_fallos(rs) == Etiquetas{});
}

TEST_CASE("mas-lentas") {
    Registros rs = ejemplo();
    CHECK(lentas(rs, 2) == Milisegundos{40, 30});
    // rs no se modificó: sigue en su orden original.
    Milisegundos orden;
    for (const Registro& r : rs) orden.push_back(r.ms);
    CHECK(orden == Milisegundos{10, 30, 20, 40});
}

}

#include "doctest.h"
#include "figuras.hpp"
#include "solution.hpp"

#include <vector>

// Cuadrado y Rectangulo no heredan de nada. vivos() cuenta los objetos de figuras vivos,
// también las copias, y se compara siempre contra lo que había al empezar el test.

TEST_SUITE("cpp-despacho-dinamico") {

TEST_CASE("area-por-tipo") {
    std::vector<Figura> lista;
    lista.emplace_back(Cuadrado{3});
    lista.emplace_back(Rectangulo{2, 5});
    CHECK(lista[0].area() == 9);
    CHECK(lista[1].area() == 10);
    CHECK(lista[1].nombre() == "rectangulo");
    int total = 0;
    for (const auto& f : lista) total += f.area();
    CHECK(total == 19);
}

TEST_CASE("escalar-llega-al-objeto") {
    std::vector<Figura> lista;
    lista.emplace_back(Cuadrado{3});
    lista[0].escala(2);
    CHECK(lista[0].area() == 36);
}

TEST_CASE("destruye-lo-que-guarda") {
    int antes = vivos();
    std::vector<Figura> lista;
    lista.reserve(10);
    lista.emplace_back(Cuadrado{3});
    lista.emplace_back(Rectangulo{1, 2});
    lista.pop_back();
    lista.pop_back();
    CHECK(vivos() == antes);
}

}

TEST_SUITE("cpp-borrado-de-tipos") {

TEST_CASE("una-copia-es-otro-objeto") {
    int antes = vivos();
    std::vector<Figura> lista;
    lista.reserve(10);
    lista.emplace_back(Cuadrado{3});
    lista.push_back(lista[0]);
    lista[1].escala(2);
    CHECK(lista[0].area() == 9);   // el original no cambia
    CHECK(lista[1].area() == 36);  // la copia sí
    CHECK(vivos() - antes == 2);
}

TEST_CASE("asignar-reemplaza") {
    std::vector<Figura> lista;
    lista.reserve(10);
    lista.emplace_back(Cuadrado{3});
    lista.emplace_back(Rectangulo{2, 5});
    lista[0] = lista[1];
    CHECK(lista[0].nombre() == "rectangulo");
    CHECK(lista[0].area() == 10);
    lista[0].escala(2);
    CHECK(lista[1].area() == 10);  // la otra figura no se entera
}

}

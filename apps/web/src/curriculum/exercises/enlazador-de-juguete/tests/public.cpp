#include "doctest.h"
#include "solution.hpp"

#include <string>

// enlaza(orden) devuelve un texto: "error duplicado s", "error indefinido s",
// o, por cada unidad que usa símbolos, "unidad:símbolo=unidad_que_lo_define".

TEST_SUITE("cpp-regla-de-una-definicion") {

TEST_CASE("dos-fuertes-es-duplicado") {
    Enlazador e;
    e.define("a", "f", "fuerte");
    e.define("b", "f", "fuerte");
    CHECK(e.enlaza({"a", "b"}) == "error duplicado f");
}

TEST_CASE("sin-definicion-es-indefinido") {
    Enlazador e;
    e.usa("a", "g");
    e.define("b", "f", "fuerte");
    CHECK(e.enlaza({"a", "b"}) == "error indefinido g");
}

TEST_CASE("dos-debiles-gana-el-primero") {
    Enlazador e;
    e.define("a", "f", "debil");
    e.define("b", "f", "debil");
    e.usa("a", "f");
    e.usa("b", "f");
    CHECK(e.enlaza({"b", "a"}) == "a:f=b b:f=b");
    CHECK(e.enlaza({"a", "b"}) == "a:f=a b:f=a");
}

TEST_CASE("el-fuerte-manda-sobre-el-debil") {
    Enlazador e;
    e.define("a", "f", "debil");
    e.define("b", "f", "fuerte");
    e.usa("a", "f");
    CHECK(e.enlaza({"a", "b"}) == "a:f=b");
}

TEST_CASE("lo-interno-no-sale") {
    Enlazador e;
    e.define("a", "f", "interno");
    e.define("b", "f", "interno");
    e.usa("a", "f");
    e.usa("b", "f");
    // Cada unidad usa su propia f.
    CHECK(e.enlaza({"a", "b"}) == "a:f=a b:f=b");

    Enlazador otro;
    otro.define("a", "f", "interno");
    otro.usa("b", "f");
    // La f interna de a no se ve desde b.
    CHECK(otro.enlaza({"a", "b"}) == "error indefinido f");
}

}

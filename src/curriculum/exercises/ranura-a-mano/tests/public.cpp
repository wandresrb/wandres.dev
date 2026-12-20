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
}

using Valores = std::vector<int>;

// registro().vivos cuenta los Vivo que existen y registro().bitacora anota cada vida:
// "+5" al construirse con 5, "-5" al destruirse, "=5" si le asignan. Cada test la empieza en blanco.

TEST_SUITE("cpp-tiempo-de-vida") {

TEST_CASE("poner-y-quitar") {
    registro() = Registro{};
    Ranura ranura;
    ranura.poner(1);
    CHECK(ranura.llena());
    CHECK(ranura.valor() == 1);
    ranura.quitar();
    CHECK_FALSE(ranura.llena());
    CHECK(registro().vivos == 0);
    CHECK(registro().bitacora == "+1 -1");
}

TEST_CASE("poner-sobre-otro") {
    registro() = Registro{};
    Ranura ranura;
    ranura.poner(1);
    ranura.poner(2);
    CHECK(ranura.valor() == 2);
    CHECK(registro().vivos == 1);
    ranura.quitar();
    // Se destruye el 1 antes de construir el 2, y nunca se asigna sobre memoria vacía (sin "=").
    CHECK(registro().bitacora == "+1 -1 +2 -2");
}

TEST_CASE("al-salir-del-bloque") {
    registro() = Registro{};
    {
        Ranura local;
        local.poner(7);
    }
    CHECK(registro().vivos == 0);
    CHECK(registro().bitacora == "+7 -7");
}

TEST_CASE("quitar-vacia") {
    registro() = Registro{};
    Ranura ranura;
    ranura.quitar();
    CHECK_FALSE(ranura.llena());
    CHECK(registro().bitacora == "");
}

}

TEST_SUITE("cpp-inicializacion") {

TEST_CASE("n-copias") {
    CHECK(lecturas(4, 7) == Valores{7, 7, 7, 7});
    CHECK(lecturas(0, 7) == Valores{});
}

TEST_CASE("valores-por-defecto") {
    Config c = config_para(443);
    CHECK(c.puerto == 443);
    CHECK(c.reintentos == 3);
    CHECK_FALSE(c.tls);
    Config d = config_para(1);
    CHECK(d.reintentos == 3);
}

}

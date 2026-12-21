#include "doctest.h"
#include "solution.hpp"

#include <functional>
#include <string>
#include <string_view>
#include <vector>

namespace {

// Cada test empieza con los contadores de documentos en cero.
void reinicia() { contadores() = Contadores{}; }

std::vector<std::string> como_textos(const std::vector<std::string_view>& vistas) {
    return {vistas.begin(), vistas.end()};
}

// Una vista está dentro del texto si no se salió de sus caracteres: no se copió nada.
bool cae_dentro(std::string_view vista, const std::string& texto) {
    std::less_equal<const char*> menor;
    const char* desde = texto.data();
    const char* hasta = texto.data() + texto.size();
    return menor(desde, vista.data()) && menor(vista.data() + vista.size(), hasta);
}

bool todas_dentro(const std::string& texto) {
    for (std::string_view v : palabras(texto)) {
        if (!cae_dentro(v, texto)) return false;
    }
    return true;
}

}  // namespace

namespace doctest {
template <> struct StringMaker<std::vector<std::string>> {
    static String convert(const std::vector<std::string>& v) {
        std::string s = "[";
        for (size_t i = 0; i < v.size(); ++i) s += (i ? ", " : "") + v[i];
        return (s + "]").c_str();
    }
};
}

using Textos = std::vector<std::string>;

TEST_SUITE("cpp-punteros-inteligentes") {

TEST_CASE("dos-pestanas-un-documento") {
    reinicia();
    Almacen almacen;
    auto p = almacen.abre("corto");
    auto q = almacen.abre("corto");
    CHECK(contadores().cargas == 1);
    CHECK(contadores().vivos == 1);
    CHECK(p.use_count() == 2);
}

TEST_CASE("la-ultima-pestana-libera") {
    reinicia();
    Almacen almacen;
    auto p = almacen.abre("corto");
    auto q = almacen.abre("corto");
    p.reset();
    CHECK(contadores().vivos == 1);
    q.reset();
    CHECK(contadores().vivos == 0);
    CHECK(almacen.en_memoria() == 0);
}

TEST_CASE("reabrir-carga-de-nuevo") {
    reinicia();
    Almacen almacen;
    auto p = almacen.abre("corto");
    p.reset();
    auto q = almacen.abre("corto");
    CHECK(contadores().cargas == 2);
    CHECK(almacen.en_memoria() == 1);
}

TEST_CASE("otro-nombre-otra-carga") {
    reinicia();
    Almacen almacen;
    auto p = almacen.abre("corto");
    auto q = almacen.abre("espacios");
    CHECK(contadores().cargas == 2);
    CHECK(almacen.en_memoria() == 2);
    q.reset();
    CHECK(almacen.en_memoria() == 1);
}

}

TEST_SUITE("cpp-vistas-no-duenas") {

TEST_CASE("partir-palabras") {
    reinicia();
    Almacen almacen;
    auto p = almacen.abre("corto");
    auto partes = palabras(p->texto);
    REQUIRE(partes.size() == 3);
    CHECK(partes[0] == "uno");
    CHECK(partes[2] == "tres");
}

TEST_CASE("varios-espacios") {
    reinicia();
    Almacen almacen;
    auto p = almacen.abre("espacios");
    CHECK(como_textos(palabras(p->texto)) == Textos{"hola", "mundo"});
}

TEST_CASE("texto-vacio") {
    reinicia();
    Almacen almacen;
    auto p = almacen.abre("vacio");
    CHECK(palabras(p->texto).size() == 0);
}

TEST_CASE("sin-copiar") {
    reinicia();
    Almacen almacen;
    auto p = almacen.abre("corto");
    CHECK(todas_dentro(p->texto));
    auto q = almacen.abre("largo");
    CHECK(todas_dentro(q->texto));
}

}

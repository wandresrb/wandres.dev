#include "doctest.h"
#include "solution.hpp"

#include <cstdint>
#include <string>
#include <vector>

namespace {

// El byte de sombra como número, para compararlo en hexadecimal: 0x00, 0x04, 0xfa (zona roja), 0xfd (liberado).
int byte_de(const Sombra& s, std::uint64_t dir) { return s.sombra(dir); }

}  // namespace

// Las direcciones son simuladas: la memoria empieza en kBase (4096) y cada bloque deja antes
// kZonaRoja (16) bytes prohibidos. El primer bloque empieza, pues, en 4112.

TEST_SUITE("cpp-sanitizadores") {

TEST_CASE("sombra-de-un-bloque") {
    Sombra s;
    CHECK(s.reserva(12) == 4112);
    CHECK(byte_de(s, 4112) == 0x00);  // el grupo de 8 bytes se puede usar entero
    CHECK(byte_de(s, 4120) == 0x04);  // del segundo grupo solo valen 4 bytes
    CHECK(byte_de(s, 4128) == 0xfa);  // después del bloque, zona roja
    CHECK(byte_de(s, 4104) == 0xfa);  // y antes también
}

TEST_CASE("dos-bloques") {
    Sombra s;
    CHECK(s.reserva(20) == 4112);
    CHECK(s.reserva(8) == 4152);  // 20 se redondea a 24; luego 16 bytes de zona roja
    CHECK(byte_de(s, 4144) == 0xfa);
    CHECK(byte_de(s, 4136) == 0xfa);
    CHECK(byte_de(s, 4128) == 0x04);
}

TEST_CASE("lecturas-en-el-borde") {
    Sombra s;
    CHECK(s.reserva(12) == 4112);
    CHECK(s.lee(4112, 8) == "ok");
    CHECK(s.lee(4120, 4) == "ok");
    CHECK(s.lee(4120, 5) == "heap-buffer-overflow");
    CHECK(s.lee(4124, 1) == "heap-buffer-overflow");
    CHECK(s.lee(4111, 1) == "heap-buffer-overflow");
}

TEST_CASE("lectura-que-cruza") {
    // Una lectura puede cruzar de un grupo de 8 bytes al siguiente: hay que mirar los dos.
    Sombra s;
    CHECK(s.reserva(12) == 4112);
    CHECK(s.lee(4116, 8) == "ok");
    CHECK(s.lee(4118, 8) == "heap-buffer-overflow");
    CHECK(s.reserva(9) == 4144);
    CHECK(s.lee(4148, 8) == "heap-buffer-overflow");
    CHECK(s.lee(4150, 8) == "heap-buffer-overflow");
}

TEST_CASE("uso-tras-liberar") {
    Sombra s;
    CHECK(s.reserva(12) == 4112);
    CHECK(s.libera(4112) == "ok");
    CHECK(byte_de(s, 4112) == 0xfd);
    CHECK(byte_de(s, 4120) == 0xfd);
    CHECK(s.lee(4112, 4) == "heap-use-after-free");
    CHECK(s.libera(4112) == "double-free");
    CHECK(s.libera(4116) == "bad-free");  // no es el principio de ningún bloque
}

TEST_CASE("cuarentena") {
    // Solo los dos últimos bloques liberados esperan en cuarentena: el tercero hace salir al más antiguo.
    Sombra s;
    CHECK(s.reserva(8) == 4112);
    CHECK(s.reserva(8) == 4136);
    CHECK(s.reserva(8) == 4160);
    CHECK(s.libera(4112) == "ok");
    CHECK(s.libera(4136) == "ok");
    CHECK(s.reserva(8) == 4184);  // ninguno ha salido de la cuarentena: bloque nuevo
    CHECK(s.libera(4160) == "ok");
    CHECK(s.reserva(8) == 4112);  // el que salió primero se reutiliza
    CHECK(s.reserva(8) == 4208);
}

TEST_CASE("reutilizar-repinta") {
    Sombra s;
    CHECK(s.reserva(16) == 4112);
    CHECK(s.reserva(8) == 4144);
    CHECK(s.reserva(8) == 4168);
    CHECK(s.reserva(8) == 4192);
    CHECK(s.libera(4112) == "ok");
    CHECK(s.libera(4144) == "ok");
    CHECK(s.libera(4168) == "ok");
    CHECK(s.reserva(12) == 4112);  // 12 y 16 se redondean a 16: se reutiliza el primero
    CHECK(byte_de(s, 4112) == 0x00);
    CHECK(byte_de(s, 4120) == 0x04);  // la sombra se pinta de nuevo
    CHECK(s.lee(4120, 4) == "ok");
    CHECK(s.lee(4124, 1) == "heap-buffer-overflow");
}

}

TEST_SUITE("cpp-medir-rendimiento") {

TEST_CASE("mediana") {
    std::vector<long> tiempos{14, 10, 90, 11, 13, 12, 12, 10, 11};
    CHECK(mediana(tiempos) == 12);
    std::vector<long> pares{3, 1, 2, 4};
    CHECK(mediana(pares) == 3);  // con cantidad par, v[n / 2]
}

TEST_CASE("percentil") {
    std::vector<long> tiempos{10, 10, 10, 11, 11, 11, 12, 12, 400};
    CHECK(percentil(tiempos, 95) == 400);
    CHECK(percentil(tiempos, 50) == 11);
    CHECK(percentil(tiempos, 80) == 12);
    std::vector<long> diez{1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    CHECK(percentil(diez, 90) == 9);
    CHECK(percentil(diez, 100) == 10);
    CHECK(percentil(diez, 91) == 10);
}

}

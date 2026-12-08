// Código viejo que nadie quiere tocar todavía. C++23 desaconseja aligned_storage.
#include "texto.hpp"

#include <type_traits>

namespace {

std::aligned_storage_t<16, 8> reserva;

}  // namespace

int estandar_heredado() {
    static_cast<void>(reserva);
    return __cplusplus > 202002L ? 23 : 20;
}

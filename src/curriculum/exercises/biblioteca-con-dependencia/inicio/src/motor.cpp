#include "motor/motor.hpp"

namespace motor {

int area(int ancho, int alto) { return ancho * alto; }

bool vio_la_bandera() {
#ifdef MOTOR_API
    return true;
#else
    return false;
#endif
}

}  // namespace motor

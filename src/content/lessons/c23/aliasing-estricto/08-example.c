// CORRECTO: memcpy no viola nada y el compilador lo reduce a un movimiento de registro
uint32_t bits(float f) {
    uint32_t u;
    memcpy(&u, &f, sizeof u);
    return u;
}

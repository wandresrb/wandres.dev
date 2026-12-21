// INCORRECTO: viola aliasing estricto, aunque "funcione" en -O0
uint32_t bits_mal(float f) {
    return *(uint32_t *)&f;      // se lee un float como si fuera un uint32_t
}

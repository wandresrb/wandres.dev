int LLVMFuzzerTestOneInput(const uint8_t *data, size_t size) {
    if (size < 2) return 0;

    uint8_t op = data[0] % N_OPERACIONES;   /* el primer byte elige la API */
    size_t n = data[1];                     /* el segundo, un parametro */

    ejecutar_operacion(op, n, data + 2, size - 2);
    return 0;
}

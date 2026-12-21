// objetivo de libFuzzer: recibe datos arbitrarios y los procesa
int LLVMFuzzerTestOneInput(const uint8_t *data, size_t size) {
    parsear(data, size);   // tu función bajo prueba
    return 0;
}

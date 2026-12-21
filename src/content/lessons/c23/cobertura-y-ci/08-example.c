int main(int argc, char **argv) {
    for (int i = 1; i < argc; i++) {
        long n; uint8_t *buf = leer_fichero(argv[i], &n);
        LLVMFuzzerTestOneInput(buf, (size_t)n);
        free(buf);
    }
    return 0;
}

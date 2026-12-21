int LLVMFuzzerInitialize(int *argc, char ***argv) {
    biblioteca_init();        /* se ejecuta una vez, antes del bucle */
    return 0;
}

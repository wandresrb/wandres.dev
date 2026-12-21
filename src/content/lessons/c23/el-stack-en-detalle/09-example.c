void traza(void)
{
    void **marco = __builtin_frame_address(0);
    for (int i = 0; i < 32 && marco; i++) {
        void *retorno = marco[1];     // direccion de retorno del marco actual
        if (!retorno) break;
        printf("#%d %p\n", i, retorno);
        marco = marco[0];             // saltar al marco del llamador
    }
}

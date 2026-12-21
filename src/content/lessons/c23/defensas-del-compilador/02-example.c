void protegida(const char *entrada) {
    long __canario = __stack_chk_guard;   // insertado por el compilador
    char buf[16];
    strcpy(buf, entrada);
    if (__canario != __stack_chk_guard)   // el overflow lo habria pisado
        __stack_chk_fail();               // aborta: "stack smashing detected"
    // ret solo se alcanza si el canario sobrevivio
}

void asignar(int **destino) {
    *destino = malloc(sizeof(int));   // modifica el puntero del llamador
    **destino = 42;
}

int *p = nullptr;
asignar(&p);            // pasamos la dirección del puntero
printf("%d\n", *p);     // 42; ahora p apunta a memoria válida

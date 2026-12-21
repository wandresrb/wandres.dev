void trabajo(size_t n) {
    int temp[n];              /* VLA en la pila */
    for (size_t i = 0; i < n; i++) temp[i] = (int)i;
    /* se libera solo al salir del ambito */
}

/* El dispositivo de Duff: desenrollado manual con entrada a mitad de bucle.
   Requiere n mayor que cero. */
void enviar(volatile char *puerto, const char *src, size_t n)
{
    size_t bloques = (n + 7) / 8;
    switch (n % 8) {
    case 0: do { *puerto = *src++;
    case 7:      *puerto = *src++;
    case 6:      *puerto = *src++;
    case 5:      *puerto = *src++;
    case 4:      *puerto = *src++;
    case 3:      *puerto = *src++;
    case 2:      *puerto = *src++;
    case 1:      *puerto = *src++;
            } while (--bloques > 0);
    }
}

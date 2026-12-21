x & (x - 1)          /* apaga el bit encendido mas bajo             */
x & (-x)             /* aisla el bit encendido mas bajo             */
x | (x + 1)          /* enciende el bit apagado mas bajo            */
(x & (x - 1)) == 0   /* x es potencia de dos, o bien x es cero      */

/* Recuento de bits de Kernighan: una vuelta por bit encendido */
int poblacion(uint32_t x) {
	int n = 0;
	while (x) { x &= x - 1; n++; }
	return n;
}

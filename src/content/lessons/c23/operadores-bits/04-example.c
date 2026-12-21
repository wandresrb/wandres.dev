uint32_t x = 1u;

x << 31          /* correcto: 0x80000000, porque x no tiene signo */
1  << 31         /* UB en int de 32 bits: desborda hacia el bit de signo */
x << 32          /* UB SIEMPRE: contador igual al ancho del tipo */
1ull << 40       /* correcto: el literal ya es de 64 bits */

/* Rotacion segura: la mascara evita el contador igual al ancho */
static inline uint32_t rotl32(uint32_t v, unsigned n) {
	return (v << (n & 31)) | (v >> ((-n) & 31));
}

/* include/linux/tnum.h: un escalar parcialmente conocido */
struct tnum {
	u64 value;   /* los bits cuyo valor se conoce */
	u64 mask;    /* los bits inciertos: un 1 marca desconocido */
};

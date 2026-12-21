#include <linux/seqlock.h>

static seqlock_t reloj = __SEQLOCK_UNLOCKED(reloj);
static u64 segundos, nanos;

/* Escritor: serio, excluye a otros escritores, mueve el contador */
void actualizar_reloj(u64 s, u64 n)
{
	write_seqlock(&reloj);
	segundos = s;
	nanos = n;
	write_sequnlock(&reloj);
}

/* Lector: optimista, reintenta si el escritor pasó por en medio */
void leer_reloj(u64 *s, u64 *n)
{
	unsigned int seq;

	do {
		seq = read_seqbegin(&reloj);
		*s = segundos;
		*n = nanos;
	} while (read_seqretry(&reloj, seq));
}

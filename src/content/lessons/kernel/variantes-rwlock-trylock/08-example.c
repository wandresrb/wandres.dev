#include <linux/seqlock.h>

static DEFINE_SEQLOCK(mi_seqlock);

/* lector: no escribe nada, no bloquea al escritor */
unsigned int seq;
do {
	seq = read_seqbegin(&mi_seqlock);
	copia = dato_compartido;
} while (read_seqretry(&mi_seqlock, seq));

/* escritor: exclusivo solo frente a otros escritores */
write_seqlock(&mi_seqlock);
dato_compartido = nuevo;
write_sequnlock(&mi_seqlock);

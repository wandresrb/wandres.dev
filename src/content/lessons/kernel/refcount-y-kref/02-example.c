#include <linux/refcount.h>

struct recurso {
	refcount_t ref;
	/* ...datos... */
};

refcount_set(&r->ref, 1);              /* al crear: 1 referencia */
refcount_inc(&r->ref);                 /* +1 (aborta con WARN si ya era 0) */

if (refcount_dec_and_test(&r->ref)) {  /* -1; true SOLO si llego a 0 */
	/* Somos el ultimo. Nadie mas tiene el objeto. Liberamos. */
	kfree(r);
}

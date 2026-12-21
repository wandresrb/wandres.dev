#include <linux/percpu-refcount.h>

struct percpu_ref ref;
percpu_ref_init(&ref, liberar_objeto, 0, GFP_KERNEL);

/* Modo PER-CPU: get/put solo tocan el contador local. Casi gratis */
percpu_ref_get(&ref);
/* ...usar el objeto con la garantia de que no morira... */
percpu_ref_put(&ref);

/* Al empezar a destruir: pasa a modo atomico y drena */
percpu_ref_kill(&ref);   /* cuando la suma global llega a 0 -> liberar_objeto */

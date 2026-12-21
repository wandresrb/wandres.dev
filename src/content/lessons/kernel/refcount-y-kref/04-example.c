#include <linux/kref.h>

struct recurso {
	struct kref refcount;
	char nombre[32];
};

/* Se llama automaticamente cuando la cuenta llega a 0 */
static void recurso_release(struct kref *ref)
{
	struct recurso *r = container_of(ref, struct recurso, refcount);
	pr_info("liberando %s\n", r->nombre);
	kfree(r);
}

static void ejemplo(void)
{
	struct recurso *r = kmalloc(sizeof(*r), GFP_KERNEL);

	kref_init(&r->refcount);                 /* cuenta = 1 */
	kref_get(&r->refcount);                  /* +1: otro contexto la toma */
	kref_put(&r->refcount, recurso_release); /* -1 */
	kref_put(&r->refcount, recurso_release); /* -1: llega a 0, llama release */
}

#include <linux/rwsem.h>

static DECLARE_RWSEM(config_sem);
static struct config actual;

static int leer_config(struct config __user *out)
{
	down_read(&config_sem);			/* muchos lectores en paralelo */
	/* la sección puede dormir: copy_to_user (nivel 12) puede fallar
	 * de página y bloquear. Con un rwsem es perfectamente legal. */
	if (copy_to_user(out, &actual, sizeof(actual))) {
		up_read(&config_sem);
		return -EFAULT;
	}
	up_read(&config_sem);
	return 0;
}

static int escribir_config(const struct config *nueva)
{
	if (down_write_killable(&config_sem))	/* escritor exclusivo */
		return -EINTR;
	actual = *nueva;
	downgrade_write(&config_sem);		/* ahora soy lector: dejo pasar lectores */
	/* ...trabajo de solo lectura tras la actualización... */
	up_read(&config_sem);
	return 0;
}

#include <linux/interrupt.h>
#include <linux/preempt.h>

static unsigned long eventos;   /* dato compartido con el ISR */

/* Contexto de proceso: puede dormir */
static void proc_ctx(void)
{
	eventos++;              /* ventana de carrera con el ISR */
}

/* Contexto de interrupcion: NO puede dormir, debe ser corto */
static irqreturn_t mi_isr(int irq, void *dev)
{
	if (in_hardirq())      /* estamos en hard IRQ */
		eventos++;     /* misma variable, otro contexto */

	return IRQ_HANDLED;
}

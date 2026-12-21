#include <linux/completion.h>

static DECLARE_COMPLETION(dma_listo);

/* el hilo que lanza el trabajo y espera el resultado */
static int hacer_transferencia(void)
{
	lanzar_dma(&transferencia);
	/* espera acotada: 0 significa que expiró el plazo */
	if (!wait_for_completion_timeout(&dma_listo, msecs_to_jiffies(500)))
		return -ETIMEDOUT;
	return 0;
}

/* la ISR, en contexto atómico, avisa cuando el hardware termina */
static irqreturn_t dma_isr(int irq, void *dev)
{
	complete(&dma_listo);		/* complete es legal en contexto atómico */
	return IRQ_HANDLED;
}

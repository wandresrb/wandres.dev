/* ANTIPATRÓN: un manejador que hace el trabajo entero dentro */
static irqreturn_t mal_handler(int irq, void *dev_id)
{
	struct mi_nic *nic = dev_id;
	int i;

	for (i = 0; i < nic->rx_pendientes; i++) {
		struct sk_buff *skb = construir_skb(nic, i); /* asigna, copia... */
		netif_rx(skb);                               /* procesa la pila entera */
	}
	return IRQ_HANDLED;   /* y mientras tanto NADIE más ha podido interrumpir */
}

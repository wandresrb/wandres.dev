/* modelo ingenuo: una interrupcion por paquete (NO hacer esto a alta tasa) */
static irqreturn_t rx_irq_ingenuo(int irq, void *data)
{
	struct mi_priv *priv = data;
	struct sk_buff *skb;

	while ((skb = mi_leer_un_paquete(priv)))  /* un skb por vuelta */
		netif_rx(skb);                    /* lo entrega a la pila */
	return IRQ_HANDLED;
}

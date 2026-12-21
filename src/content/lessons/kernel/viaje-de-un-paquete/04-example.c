/* Contexto softirq: se drena el anillo hasta agotar el presupuesto */
static int mi_poll(struct napi_struct *napi, int budget)
{
	struct mi_priv *priv = container_of(napi, struct mi_priv, napi);
	int done = 0;

	while (done < budget) {
		struct sk_buff *skb = mi_fetch_rx(priv);   /* saca una trama del anillo DMA */
		if (!skb)
			break;
		skb->protocol = eth_type_trans(skb, priv->netdev);
		napi_gro_receive(napi, skb);               /* entra a la pila */
		done++;
	}

	if (done < budget) {
		napi_complete_done(napi, done);            /* nada mas que hacer */
		mi_enable_rx_irq(priv);                    /* vuelve a permitir interrupciones */
	}
	return done;
}

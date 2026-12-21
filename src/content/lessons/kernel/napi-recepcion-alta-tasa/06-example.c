static int mi_poll(struct napi_struct *napi, int budget)
{
	struct mi_priv *priv = container_of(napi, struct mi_priv, napi);
	int work_done = 0;

	while (work_done < budget) {
		struct sk_buff *skb = mi_rx_uno(priv);  /* saca uno del anillo */
		if (!skb)
			break;                          /* anillo vacio */
		napi_gro_receive(napi, skb);            /* a la pila, con GRO */
		work_done++;
	}

	if (work_done < budget) {                       /* vaciamos: volver a IRQs */
		napi_complete_done(napi, work_done);
		mi_habilitar_rx_irq(priv);
	}
	return work_done;                               /* == budget: se re-sondea */
}

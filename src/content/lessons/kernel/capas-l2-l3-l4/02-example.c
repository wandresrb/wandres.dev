/* Nucleo del despacho de recepcion (net/core/dev.c, esencia simplificada) */
type = skb->protocol;
list_for_each_entry_rcu(ptype, &ptype_base[ntohs(type) & PTYPE_HASH_MASK], list) {
	if (ptype->type == type && (!ptype->dev || ptype->dev == skb->dev)) {
		if (pt_prev)
			deliver_skb(skb, pt_prev, orig_dev);  /* al consumidor anterior */
		pt_prev = ptype;                              /* recuerda este */
	}
}
if (pt_prev)
	ret = pt_prev->func(skb, skb->dev, pt_prev, orig_dev);  /* p. ej. ip_rcv */

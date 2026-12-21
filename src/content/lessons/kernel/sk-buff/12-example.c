if (skb_cow(skb, headroom_extra) < 0)   /* si esta clonado, copia; si no, no hace nada */
	goto drop;                       /* ahora es seguro escribir el bufer */
/* modificar cabeceras aqui */
consume_skb(otro);                       /* liberar en el camino de exito... */
kfree_skb_reason(malo, SKB_DROP_REASON_IP_CSUM);  /* ...o registrar el descarte con motivo */

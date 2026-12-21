skb = alloc_skb(size, GFP_ATOMIC);      /* reserva head..end */
skb_reserve(skb, MAX_HEADER);           /* headroom para cabeceras futuras */
carga = skb_put(skb, payload_len);      /* extiende tail: zona de payload */
th = skb_push(skb, sizeof(struct tcphdr));  /* antepone cabecera: data retrocede */
skb_pull(skb, sizeof(struct tcphdr));   /* consume cabecera: data avanza (en RX) */

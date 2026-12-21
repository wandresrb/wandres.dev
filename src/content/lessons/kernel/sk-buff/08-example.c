struct sk_buff *skb = napi_alloc_skb(napi, MAX_LEN);
skb_reserve(skb, NET_IP_ALIGN + hdr_len);  /* crea headroom: data y tail avanzan juntos */

skb_put(skb, payload_len);                 /* extiende por la cola: tail y len suben */
memcpy(skb->data, payload, payload_len);   /* rellena la region recien abierta */

skb_push(skb, sizeof(struct iphdr));       /* antepone cabecera: data baja, len sube */
skb_pull(skb, sizeof(struct iphdr));       /* consume cabecera: data sube, len baja */

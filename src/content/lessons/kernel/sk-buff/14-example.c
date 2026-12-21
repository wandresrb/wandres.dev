struct sk_buff_head cola;
skb_queue_head_init(&cola);
skb_queue_tail(&cola, skb);                    /* encola por el final, bajo el lock de la cola */
struct sk_buff *primero = skb_dequeue(&cola);  /* desencola por el frente, o NULL si vacia */

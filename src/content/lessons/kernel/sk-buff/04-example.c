static inline unsigned int skb_headroom(const struct sk_buff *skb)
{
	return skb->data - skb->head;      /* hueco por delante */
}
static inline int skb_tailroom(const struct sk_buff *skb)
{
	return skb_is_nonlinear(skb) ? 0 : skb->end - skb->tail;  /* hueco por detras */
}

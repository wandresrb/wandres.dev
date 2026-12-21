struct sk_buff *c = skb_clone(skb, GFP_ATOMIC);
/* c y skb son structs distintas que COMPARTEN el mismo bufer de datos */
/* skb_shinfo(skb)->dataref pasa a 2: dos skb miran el mismo bufer */

/* El skb sabe siempre por que interfaz viaja: skb->dev es su net_device */
struct net_device *dev = skb->dev;
skb->protocol = eth_type_trans(skb, dev);   /* L2 usa la interfaz para leer la trama */
/* ...y al transmitir, el nucleo elige dev por la ruta y llama a dev->netdev_ops->ndo_start_xmit */

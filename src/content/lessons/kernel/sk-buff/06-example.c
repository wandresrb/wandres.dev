/* Al recibir, cada capa marca donde empieza; el acceso es un cast sobre el offset */
skb_reset_mac_header(skb);                 /* L2 empieza en data */
skb_pull(skb, ETH_HLEN);                   /* consume la cabecera Ethernet */
skb_reset_network_header(skb);             /* L3 empieza donde quedo data */

struct ethhdr *eth = eth_hdr(skb);         /* head + mac_header */
struct iphdr  *iph = ip_hdr(skb);          /* head + network_header */
struct tcphdr *th  = tcp_hdr(skb);         /* head + transport_header */

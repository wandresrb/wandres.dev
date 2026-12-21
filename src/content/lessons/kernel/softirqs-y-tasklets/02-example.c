/* un subsistema del núcleo declara su vector una sola vez, al arrancar */
open_softirq(NET_RX_SOFTIRQ, net_rx_action);

/* el driver, desde su mitad superior, solo lo marca pendiente en esta CPU */
__raise_softirq_irqoff(NET_RX_SOFTIRQ);

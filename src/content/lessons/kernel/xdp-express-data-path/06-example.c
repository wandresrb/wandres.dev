/* dentro del poll del driver, sobre el marco recien llegado por DMA */
struct xdp_buff xdp;
xdp_init_buff(&xdp, frame_sz, &rxq->xdp_rxq);
xdp_prepare_buff(&xdp, page_addr, headroom, len, true);

act = bpf_prog_run_xdp(xdp_prog, &xdp);   /* corre el programa JITeado */
switch (act) {
case XDP_PASS:
	skb = mi_construir_skb(priv, &xdp);   /* SOLO aqui nace el sk_buff */
	napi_gro_receive(napi, skb);
	break;
case XDP_TX:
	mi_xdp_xmit_de_vuelta(priv, &xdp);    /* rebota por la misma NIC */
	break;
case XDP_REDIRECT:
	xdp_do_redirect(dev, &xdp, xdp_prog); /* a otra NIC, CPU o socket */
	break;
case XDP_DROP:
default:
	xdp_return_buff(&xdp);                /* recicla la pagina; jamas hubo skb */
}

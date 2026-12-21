/* net/ipv4/tcp.c, esqueleto de tcp_recvmsg */
do {
	skb = skb_peek(&sk->sk_receive_queue);
	if (!skb) {
		if (sk->sk_state != TCP_ESTABLISHED || !timeo)
			break;                       /* nada mas que esperar */
		sk_wait_data(sk, &timeo, NULL);      /* duerme hasta sk_data_ready */
		continue;
	}
	used = min(skb->len - offset, len - copied);
	skb_copy_datagram_msg(skb, offset, msg, used);  /* copia al usuario: copy_to_user */
	copied += used;
	if (consumido_entero)
		sk_eat_skb(sk, skb);             /* libera el skb y ajusta la ventana */
} while (copied < len);

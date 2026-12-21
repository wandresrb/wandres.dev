/* net/ipv4/tcp.c, esqueleto de tcp_sendmsg_locked */
while (msg_data_left(msg)) {
	struct sk_buff *skb = tcp_write_queue_tail(sk);
	int copy;

	if (!skb || !tcp_skb_can_collapse_to(skb))
		skb = tcp_stream_alloc_skb(sk, sk->sk_allocation, false);  /* nuevo segmento */

	copy = min_t(int, msg_data_left(msg), mss_now - skb->len);
	if (skb_availroom(skb) <= 0 || sk_wmem_schedule(sk, copy) == 0) {
		tcp_push(sk, flags, mss_now, ...);         /* sin hueco: empuja */
		sk_stream_wait_memory(sk, &timeo);         /* y si toca, duerme */
		continue;
	}
	skb_add_data_nocache(sk, skb, &msg->msg_iter, copy);  /* copia del usuario */
	copied += copy;
}
__tcp_push_pending_frames(sk, mss_now, TCP_NAGLE_PUSH);

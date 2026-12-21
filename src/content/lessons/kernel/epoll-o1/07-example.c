/* fs/eventpoll.c, esencia de ep_poll_callback: se dispara al llegar el dato */
static int ep_poll_callback(wait_queue_entry_t *wait, unsigned mode, int sync, void *key)
{
	struct epitem *epi = ep_item_from_wait(wait);
	struct eventpoll *ep = epi->ep;

	list_add_tail(&epi->rdllink, &ep->rdllist);  /* el fd listo entra en la lista */
	wake_up(&ep->wq);                            /* despierta a epoll_wait */
	return 1;
}

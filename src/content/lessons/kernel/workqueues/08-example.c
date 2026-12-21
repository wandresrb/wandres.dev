dev->wq = alloc_workqueue("mi-dev", WQ_UNBOUND | WQ_MEM_RECLAIM, 0);
if (!dev->wq)
	return -ENOMEM;

queue_work(dev->wq, &dev->trabajo);   /* encola en TU cola, no en la del sistema */

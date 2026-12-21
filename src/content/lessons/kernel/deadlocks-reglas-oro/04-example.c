/* asume el lock cogido; lo documenta y lo verifica */
static void contar_locked(struct mi_dispositivo *dev)
{
	lockdep_assert_held(&dev->lock);
	dev->n++;
}

/* envoltura que adquiere y delega */
static void contar(struct mi_dispositivo *dev)
{
	spin_lock(&dev->lock);
	contar_locked(dev);
	spin_unlock(&dev->lock);
}

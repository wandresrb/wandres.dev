static void actualizar_estado(struct dispositivo *dev)
{
	spin_lock(&dev->lock);        /* segunda adquisicion */
	dev->estado = LISTO;
	spin_unlock(&dev->lock);
}

void procesar(struct dispositivo *dev)
{
	spin_lock(&dev->lock);        /* primera adquisicion */
	dev->pendiente = false;
	actualizar_estado(dev);       /* AUTO-DEADLOCK: dev->lock ya esta tomado */
	spin_unlock(&dev->lock);
}

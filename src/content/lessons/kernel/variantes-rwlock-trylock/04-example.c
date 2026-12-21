if (spin_trylock(&dev->lock)) {
	/* lo conseguimos: sección crítica */
	drenar_cola(dev);
	spin_unlock(&dev->lock);
} else {
	/* estaba ocupado: haz otra cosa, no bloquees */
	programar_reintento(dev);
}

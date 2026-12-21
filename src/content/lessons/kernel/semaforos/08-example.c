/* intenta coger un permiso sin dormir jamás */
if (down_trylock(&canales)) {
	/* no había permiso libre: sigue otra estrategia en vez de esperar */
	return -EAGAIN;
}
...usar el canal...
up(&canales);

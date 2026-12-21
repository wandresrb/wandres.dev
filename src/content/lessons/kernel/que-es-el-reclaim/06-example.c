/* mm/vmscan.c — do_try_to_free_pages */
do {
	sc->nr_scanned = 0;
	shrink_zones(zonelist, sc);          /* -> shrink_node -> shrink_lruvec */

	if (sc->nr_reclaimed >= sc->nr_to_reclaim)
		break;                       /* ya tenemos bastante */

	/* bajar la prioridad = escanear el doble en la vuelta siguiente */
} while (--sc->priority >= 0);

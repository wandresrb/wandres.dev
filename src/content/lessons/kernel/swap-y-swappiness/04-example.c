/* mm/vmscan.c — get_scan_count, el reparto de presión */
total_cost = sc->anon_cost + sc->file_cost;
anon_cost  = total_cost + sc->anon_cost;
file_cost  = total_cost + sc->file_cost;
total_cost = anon_cost + file_cost;

/* swappiness sube el peso de reclamar anónimas */
ap = swappiness * (total_cost + 1);
ap /= anon_cost + 1;

/* (200 - swappiness) sube el peso de reclamar archivo */
fp = (MAX_SWAPPINESS - swappiness) * (total_cost + 1);
fp /= file_cost + 1;

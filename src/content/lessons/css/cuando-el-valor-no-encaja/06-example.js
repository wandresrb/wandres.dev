/* Comprobacion rapida: si esta registrada, el valor calculado esta resuelto. */
getComputedStyle(el).getPropertyValue('--radio');  /* "8px" y no "calc(...)" */

/* Antes: densidad que oculta la indefinicion */
buffer[indice] = indice++;

/* Despues: dos sentencias, orden garantizado, intencion evidente */
buffer[indice] = indice;
indice++;

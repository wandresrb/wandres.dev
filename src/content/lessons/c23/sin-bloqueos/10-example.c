/* La respuesta correcta al 95 % de los casos, por este orden: */
/* 1. No compartir: particionar los datos por hilo.            */
/* 2. Comunicar por mensajes: una cola con mutex y condicion.  */
/* 3. Un contador atomico suelto: relaxed y listo.             */
/* 4. Un mutex sobre la estructura entera.                     */
/* 5. Solo entonces, y con TSan, una estructura sin bloqueos.  */

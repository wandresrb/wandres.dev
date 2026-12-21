/* encolar un buffer hacia el dispositivo */
struct scatterlist sg;
sg_init_one(&sg, buf, len);
virtqueue_add_outbuf(vq, &sg, 1, buf, GFP_ATOMIC);   /* ocupa un descriptor */

/* avisar al anfitrion solo si hace falta */
if (virtqueue_kick_prepare(vq))
	virtqueue_notify(vq);            /* el kick: un VM exit, no uno por buffer */

/* mas tarde, en el manejador de interrupcion, recoger lo terminado */
unsigned int largo;
while ((buf = virtqueue_get_buf(vq, &largo)) != NULL)
	procesar_completado(buf, largo);

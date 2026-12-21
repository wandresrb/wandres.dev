// Tres disparadores, ninguna consulta en la ruta caliente
window.addEventListener("load", vigilar);
emisor.on("importacion:terminada", vigilar);
emisor.on("descarga:terminada", vigilar);
setInterval(vigilar, 30 * 60 * 1000); // deriva lenta: media hora basta

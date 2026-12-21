// Todo lo que el navegador ofrece va en la misma direccion: hacia fuera.
await fetch("https://ejemplo.com/recurso");          // peticion y respuesta
new EventSource("https://ejemplo.com/eventos");      // flujo del servidor al cliente
new WebSocket("wss://ejemplo.com/canal");            // bidireccional, pero yo llamo
new WebTransport("https://ejemplo.com/wt");          // bidireccional, pero yo llamo

// No existe, y no va a existir, nada parecido a esto:
// escuchar en el puerto 9000 y aceptar lo que llegue.

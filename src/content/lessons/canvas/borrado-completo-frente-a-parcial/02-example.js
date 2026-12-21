ctx.clearRect(0, 0, ancho, alto);        // deja negro transparente
ctx.fillStyle = '#1e1e2e';
ctx.fillRect(0, 0, ancho, alto);         // deja un color opaco
canvas.width = canvas.width;             // reinicia el bufer y TODO el estado

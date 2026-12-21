ctx.font = 'bold 64px system-ui';
ctx.lineJoin = 'round';                  // evita puas en los vertices de los glifos
ctx.strokeStyle = '#11111b';
ctx.lineWidth = 8;
ctx.strokeText('Canvas', 40, 90);        // primero el contorno, mas grueso
ctx.fillStyle = '#f9e2af';
ctx.fillText('Canvas', 40, 90);          // el relleno tapa la mitad interior

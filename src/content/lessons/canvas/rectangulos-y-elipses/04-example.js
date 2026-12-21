// Marco: rectangulo exterior horario, interior antihorario -> agujero
ctx.beginPath();
ctx.rect(20, 20, 200, 140);
ctx.rect(220, 160, -160, -100);   // dimensiones negativas: sentido inverso
ctx.fillStyle = '#94e2d5';
ctx.fill();                        // regla nonzero: el interior queda vacio

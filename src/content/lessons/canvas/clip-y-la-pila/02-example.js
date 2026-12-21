ctx.beginPath();
ctx.arc(150, 150, 100, 0, Math.PI * 2);
ctx.clip();                     // regla nonzero por defecto
ctx.clip('evenodd');            // o la regla par-impar
ctx.clip(rutaPath2D);           // o una Path2D directamente

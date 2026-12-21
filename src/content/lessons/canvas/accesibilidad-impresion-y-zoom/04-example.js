const boton = document.getElementById('serie-1');
ctx.beginPath();
ctx.rect(x, y, w, h);
ctx.fill();
ctx.drawFocusIfNeeded(boton);   // dibuja el anillo de foco si el boton tiene el foco

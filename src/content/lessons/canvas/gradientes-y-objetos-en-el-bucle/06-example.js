const patron = ctx.createPattern(imagenTextura, 'repeat');
patron.setTransform(new DOMMatrix().translate(desplazamiento, 0).scale(0.5));
ctx.fillStyle = patron;
ctx.fillRect(0, 0, ancho, alto);

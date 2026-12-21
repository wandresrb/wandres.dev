const patron = ctx.createPattern(textura, 'repeat');
patron.setTransform(new DOMMatrix().translate(20, 20).rotate(30).scale(0.5));
ctx.fillStyle = patron;
ctx.fillRect(0, 0, 400, 300);

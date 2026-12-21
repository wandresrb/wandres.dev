const rueda = new Path2D();
rueda.arc(0, 0, 18, 0, Math.PI * 2);

const chasis = new Path2D();
chasis.roundRect(-60, -22, 120, 34, 8);

const coche = new Path2D();
coche.addPath(chasis);
coche.addPath(rueda, new DOMMatrix().translate(-34, 14));
coche.addPath(rueda, new DOMMatrix().translate(34, 14));

ctx.fillStyle = '#89b4fa';
ctx.fill(coche);

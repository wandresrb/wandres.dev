// dibujo.worker.js
let ctx = null;

self.addEventListener('message', (e) => {
if (e.data.tipo === 'init') {
    ctx = e.data.lienzo.getContext('2d');
    requestAnimationFrame(pintar);            // rAF existe dentro del worker
}
if (e.data.tipo === 'datos') datos = e.data.valores;
});

let datos = [];
function pintar() {
const { width: w, height: h } = ctx.canvas;
ctx.clearRect(0, 0, w, h);
ctx.beginPath();
for (let i = 0; i < datos.length; i++) {
    const x = (i / (datos.length - 1)) * w;
    const y = h - datos[i] * h;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
}
ctx.strokeStyle = '#89b4fa';
ctx.lineWidth = 2;
ctx.stroke();
requestAnimationFrame(pintar);
}

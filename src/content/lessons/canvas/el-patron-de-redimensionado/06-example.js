const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

function pintar() {
  ajustar(canvas, ctx);
  // A partir de aqui trabajamos en pixeles CSS
  const w = canvas.width / (window.devicePixelRatio || 1);
  const h = canvas.height / (window.devicePixelRatio || 1);

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#89b4fa';
  ctx.fillRect(20, 20, w - 40, h - 40);
  ctx.fillStyle = '#11111b';
  ctx.font = '16px system-ui';
  ctx.fillText(`${w.toFixed(0)} x ${h.toFixed(0)} CSS`, 36, 48);
}

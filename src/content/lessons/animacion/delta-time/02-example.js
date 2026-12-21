let x = 0;

function frame() {
  x += 2;                                    // 2 pixeles por FRAME
  caja.style.transform = `translateX(${x}px)`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

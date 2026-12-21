function medirLienzo(n, fotogramas = 60) {
  const lienzo = document.createElement('canvas');
  const dpr = devicePixelRatio;
  lienzo.width = 800 * dpr; lienzo.height = 600 * dpr;
  lienzo.style.cssText = 'width:800px;height:600px';
  document.body.appendChild(lienzo);
  const ctx = lienzo.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  return new Promise(resolve => {
    const tiempos = [];
    let previo = performance.now(), k = 0;
    function paso(t) {
      tiempos.push(t - previo);
      previo = t;
      ctx.clearRect(0, 0, 800, 600);
      ctx.fillStyle = '#89b4fa';
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * 800, Math.random() * 600, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (++k < fotogramas) requestAnimationFrame(paso);
      else { tiempos.sort((a, b) => a - b); resolve(tiempos[Math.floor(tiempos.length * 0.95)]); }
    }
    requestAnimationFrame(paso);
  });
}

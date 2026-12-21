function construirAtlas(definiciones, lado = 64, dpr = 1) {
  const columnas = Math.ceil(Math.sqrt(definiciones.length));
  const filas = Math.ceil(definiciones.length / columnas);
  const hoja = document.createElement('canvas');
  hoja.width = columnas * lado * dpr;
  hoja.height = filas * lado * dpr;
  const c = hoja.getContext('2d');
  c.scale(dpr, dpr);

  const marcos = {};
  definiciones.forEach((def, i) => {
    const col = i % columnas, fil = Math.floor(i / columnas);
    const x = col * lado, y = fil * lado;
    c.save();
    c.translate(x + lado / 2, y + lado / 2);   // cada icono se dibuja centrado
    def.dibujar(c, lado * 0.4);
    c.restore();
    marcos[def.nombre] = { x: x * dpr, y: y * dpr, w: lado * dpr, h: lado * dpr };
  });
  return { imagen: hoja, marcos, dpr };
}

const atlas = construirAtlas([
  { nombre: 'circulo', dibujar: (c, r) => {
      c.fillStyle = '#89b4fa'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); } },
  { nombre: 'cuadrado', dibujar: (c, r) => {
      c.fillStyle = '#a6e3a1'; c.fillRect(-r, -r, r * 2, r * 2); } },
  { nombre: 'triangulo', dibujar: (c, r) => {
      c.fillStyle = '#f9e2af'; c.beginPath();
      c.moveTo(0, -r); c.lineTo(r, r); c.lineTo(-r, r); c.closePath(); c.fill(); } },
], 64, window.devicePixelRatio || 1);

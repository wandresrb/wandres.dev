// paint-rayas.js, registrado con CSS.paintWorklet.addModule('paint-rayas.js')
registerPaint('rayas', class {
  static get inputProperties() { return ['--raya-color', '--raya-ancho']; }
  paint(ctx, size, props) {
    const color = props.get('--raya-color').toString().trim() || '#89b4fa';
    const ancho = parseFloat(props.get('--raya-ancho')) || 8;
    ctx.fillStyle = color;
    for (let x = -size.height; x < size.width; x += ancho * 2) {
      ctx.beginPath();
      ctx.moveTo(x, size.height);
      ctx.lineTo(x + size.height, 0);
      ctx.lineTo(x + size.height + ancho, 0);
      ctx.lineTo(x + ancho, size.height);
      ctx.fill();
    }
  }
});

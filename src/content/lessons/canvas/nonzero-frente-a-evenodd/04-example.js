// A: mismo sentido + nonzero -> disco lleno
ctx.beginPath();
ctx.arc(90, 100, 70, 0, Math.PI * 2, false);
ctx.moveTo(130, 100);
ctx.arc(90, 100, 35, 0, Math.PI * 2, false);
ctx.fillStyle = '#89b4fa'; ctx.fill();

// B: sentidos opuestos + nonzero -> anillo
ctx.beginPath();
ctx.arc(260, 100, 70, 0, Math.PI * 2, false);
ctx.moveTo(295, 100);
ctx.arc(260, 100, 35, 0, Math.PI * 2, true);   // invertido
ctx.fillStyle = '#a6e3a1'; ctx.fill();

// C: mismo sentido + evenodd -> anillo tambien
ctx.beginPath();
ctx.arc(430, 100, 70, 0, Math.PI * 2, false);
ctx.moveTo(465, 100);
ctx.arc(430, 100, 35, 0, Math.PI * 2, false);
ctx.fillStyle = '#f9e2af'; ctx.fill('evenodd');

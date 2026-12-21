// A: color con alfa
ctx.fillStyle = 'rgba(137,180,250,0.5)';
ctx.fillRect(20, 20, 100, 100);
ctx.fillRect(70, 70, 100, 100);       // la zona solapada se ve mas opaca

// B: globalAlpha
ctx.globalAlpha = 0.5;
ctx.fillStyle = '#89b4fa';
ctx.fillRect(220, 20, 100, 100);
ctx.fillRect(270, 70, 100, 100);      // igual: la zona solapada tambien

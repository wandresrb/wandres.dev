const img = new Image();
img.src = '/foto-grande.jpg';
await img.decode();          // aqui ya no hay sorpresas
ctx.drawImage(img, 0, 0);    // dibujo barato y predecible

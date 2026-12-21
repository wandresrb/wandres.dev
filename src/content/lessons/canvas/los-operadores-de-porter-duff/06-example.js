// Tenir una silueta ya dibujada
ctx.drawImage(sprite, 0, 0);
ctx.globalCompositeOperation = 'source-atop';
ctx.fillStyle = 'rgba(243,139,168,0.6)';
ctx.fillRect(0, 0, W, H);              // el rectangulo solo tine el sprite
ctx.globalCompositeOperation = 'source-over';

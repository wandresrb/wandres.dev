const ctx = canvas.getContext('2d', { alpha: false });
ctx.clearRect(0, 0, 400, 300);
// El canvas queda NEGRO, no transparente. clearRect pinta negro opaco.

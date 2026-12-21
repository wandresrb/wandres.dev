const blob = await (await fetch(url)).blob();
const bitmap = await createImageBitmap(blob);
ctx.drawImage(bitmap, 0, 0);

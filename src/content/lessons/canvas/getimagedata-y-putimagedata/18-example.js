// Solo la zona modificada se escribe al canvas
ctx.putImageData(mundo, 0, 0, minX, minY, maxX - minX + 1, maxY - minY + 1);

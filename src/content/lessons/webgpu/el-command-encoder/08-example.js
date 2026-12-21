const bytesPorPixel = 4;
const bytesPorFila = Math.ceil(ancho * bytesPorPixel / 256) * 256;
const tamanoBuffer = bytesPorFila * alto;

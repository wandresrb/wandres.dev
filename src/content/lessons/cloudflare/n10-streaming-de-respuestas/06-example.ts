function sse(dato: unknown): string {
  return `data: ${JSON.stringify(dato)}\n\n`;
}

// dentro del productor asincrono, sobre el writer del TransformStream:
await writer.write(encoder.encode(sse({ progreso: 42 })));

// y las cabeceras que lo declaran como flujo de eventos:
const headers = {
  "content-type": "text/event-stream",
  "cache-control": "no-cache",
};

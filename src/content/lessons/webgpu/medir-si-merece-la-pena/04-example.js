const consultas = device.createQuerySet({ type: 'timestamp', count: 2 });

const pass = encoder.beginRenderPass({
  colorAttachments: [/* ... */],
  timestampWrites: {
    querySet: consultas,
    beginningOfPassWriteIndex: 0,
    endOfPassWriteIndex: 1,
  },
});

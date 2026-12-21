const emitirEsteFrame = Math.round(TASA * dt);
device.queue.writeBuffer(bufContadores, 0,
  new Uint32Array([emitirEsteFrame, 0]));      // presupuesto, vivas

encoder.pushDebugGroup('preparacion de sombras');
encoder.copyBufferToBuffer(a, b, tam);
const pase = encoder.beginRenderPass(descSombras);
pase.insertDebugMarker('cascada 0');
// ... dibujos
pase.end();
encoder.popDebugGroup();

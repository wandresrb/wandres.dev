const encoder = device.createCommandEncoder({ label: "fotograma" });

encoder.pushDebugGroup("sombras");
for (let i = 0; i < 4; i++) {
  const pass = encoder.beginRenderPass(descriptorCascada(i));
  pass.pushDebugGroup(`cascada-${i}`);
  dibujarOcluyentes(pass, i);
  pass.popDebugGroup();
  pass.end();
}
encoder.popDebugGroup();

encoder.pushDebugGroup("gbuffer");
const pass = encoder.beginRenderPass(descriptorGBuffer);
pass.insertDebugMarker("opacos");
dibujarOpacos(pass);
pass.insertDebugMarker("decals");
dibujarDecals(pass);
pass.end();
encoder.popDebugGroup();

device.queue.submit([encoder.finish()]);

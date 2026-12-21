const DEPURAR = import.meta.env.DEV;

function grupo(e: GPURenderPassEncoder, nombre: () => string, cuerpo: () => void) {
  if (DEPURAR) e.pushDebugGroup(nombre());
  cuerpo();
  if (DEPURAR) e.popDebugGroup();
}

const datos = await (await fetch('/malla.bin')).arrayBuffer();
const buffer = device.createBuffer({
size: Math.ceil(datos.byteLength / 4) * 4,
usage: GPUBufferUsage.VERTEX,
mappedAtCreation: true,
});
new Uint8Array(buffer.getMappedRange()).set(new Uint8Array(datos));
buffer.unmap();

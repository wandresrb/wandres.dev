// Cubo unitario centrado en el origen: 8 vertices, 36 indices.
const ESQUINAS = new Float32Array([
  -1,-1,-1,  1,-1,-1,  1, 1,-1, -1, 1,-1,
  -1,-1, 1,  1,-1, 1,  1, 1, 1, -1, 1, 1,
]);
const INDICES = new Uint16Array([
  0,1,2, 0,2,3,  4,6,5, 4,7,6,  0,4,5, 0,5,1,
  3,2,6, 3,6,7,  0,3,7, 0,7,4,  1,5,6, 1,6,2,
]);

pass.setPipeline(pipelineCaja);
pass.setBindGroup(0, grupoCajas);
pass.setVertexBuffer(0, bufferEsquinas);
pass.setIndexBuffer(bufferIndices, "uint16");

for (let i = 0; i < candidatos.length; i++) {
  pass.beginOcclusionQuery(i);
  pass.drawIndexed(36, 1, 0, 0, i);   // firstInstance = i, indexa volumenes[]
  pass.endOcclusionQuery();
}
pass.end();

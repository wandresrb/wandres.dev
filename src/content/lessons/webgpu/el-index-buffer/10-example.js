pase.setVertexBuffer(0, verticesGlobal);   // una vez por fotograma
pase.setIndexBuffer(indicesGlobal, 'uint16');
for (const objeto of visibles) {
pase.setBindGroup(2, objeto.material);
pase.drawIndexed(objeto.numIndices, 1, objeto.primerIndice, objeto.baseVertice, objeto.instancia);
}

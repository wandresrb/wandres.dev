function dibujarOpacos(pass, escena) {
  pass.setBindGroup(0, grupoFrame);      // 1 vez
  pass.setBindGroup(3, grupoTecnica);    // 1 vez

  for (const material of escena.materialesOrdenados) {
    pass.setPipeline(material.pipeline);
    pass.setBindGroup(1, material.grupo);          // 1 vez por material

    for (const objeto of material.objetos) {
      pass.setBindGroup(2, grupoObjeto, [objeto.offset]); // 1 vez por objeto
      pass.setVertexBuffer(0, objeto.malla.vertices);
      pass.setIndexBuffer(objeto.malla.indices, 'uint32');
      pass.drawIndexed(objeto.malla.cuenta);
    }
  }
}

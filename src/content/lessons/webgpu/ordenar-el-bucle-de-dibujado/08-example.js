function emitirLista(pass, lista) {
  let ultimoPipeline = -1;
  let ultimoMaterial = -1;
  let ultimaMalla    = -1;

  for (const d of lista) {
    if (d.pipeline !== ultimoPipeline) {
      pass.setPipeline(pipelines[d.pipeline]);
      ultimoPipeline = d.pipeline;
      ultimoMaterial = -1;   // el cambio de pipeline puede invalidar el grupo
      ultimaMalla    = -1;
    }
    if (d.material !== ultimoMaterial) {
      pass.setBindGroup(2, materiales[d.material].grupo);
      ultimoMaterial = d.material;
    }
    if (d.malla !== ultimaMalla) {
      const m = mallas[d.malla];
      pass.setVertexBuffer(0, m.vertices);
      pass.setIndexBuffer(m.indices, 'uint32');
      ultimaMalla = d.malla;
    }
    pass.setBindGroup(1, grupoObjeto, offsets, d.slot, 1);
    pass.drawIndexed(mallas[d.malla].cuenta);
  }
}

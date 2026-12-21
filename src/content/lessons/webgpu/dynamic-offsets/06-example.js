for (let i = 0; i < objetos.length; i++) {
  pass.setBindGroup(2, grupoObjeto, [i * paso]);
  pass.drawIndexed(objetos[i].cuenta);
}

for await (const [nombre, manejador] of datos.entries()) {
  console.log(manejador.kind, nombre);   // 'file' | 'directory'
}

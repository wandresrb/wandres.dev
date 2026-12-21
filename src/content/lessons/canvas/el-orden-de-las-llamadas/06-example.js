function pintar(escena) {
  ctx.clearRect(0, 0, W, H);
  pintarFondo();                 // 1. lo que va detras de todo
  pintarRejilla();               // 2. referencia
  for (const f of escena.figuras) pintarFigura(f);   // 3. contenido
  pintarSeleccion(escena);       // 4. adornos de estado
  pintarInterfaz();              // 5. lo que nunca se tapa
}

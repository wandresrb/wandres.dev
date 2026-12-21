function Lienzo() {
  let canvas!: HTMLCanvasElement;
  onMount(() => {
    // Ya esta en el DOM: medir y dibujar tienen sentido aqui.
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d")!;
    ctx.fillRect(0, 0, rect.width, rect.height);
  });
  return <canvas ref={canvas} />;
}

function Lienzo() {
  let canvas!: HTMLCanvasElement;
  onMount(() => {
    const rect = canvas.getBoundingClientRect();   // ya insertado: mide de verdad
    const ctx = canvas.getContext("2d")!;
    ctx.fillRect(0, 0, rect.width, rect.height);
  });
  return <canvas ref={canvas} />;
}

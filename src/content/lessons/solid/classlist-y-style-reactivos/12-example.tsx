import { createSignal } from "solid-js";

function Halo() {
  const [pos, setPos] = createSignal({ x: 0, y: 0 });
  return (
    <div
      class="halo"
      style:transform={`translate(${pos().x}px, ${pos().y}px)`} // solo composite
      onPointerMove={(e) => setPos({ x: e.clientX, y: e.clientY })}
    />
  );
}

import { createSignal, onCleanup, type Accessor } from "solid-js";

function createMousePosition(): Accessor<{ x: number; y: number }> {
  const [pos, setPos] = createSignal({ x: 0, y: 0 });
  const onMove = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
  window.addEventListener("mousemove", onMove);
  onCleanup(() => window.removeEventListener("mousemove", onMove));
  return pos;
}

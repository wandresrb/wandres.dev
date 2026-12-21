import { useAutoAnimate } from "@formkit/auto-animate/react";

function Tareas({ tareas }) {
  const [padre] = useAutoAnimate({ duration: 200 });
  return <ul ref={padre}>{tareas.map((t) => <li key={t.id}>{t.texto}</li>)}</ul>;
}

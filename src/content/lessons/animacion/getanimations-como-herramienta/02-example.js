function inventario() {
  return document.getAnimations().map((a) => {
    const t = a.effect?.getComputedTiming?.() ?? {};
    return {
      tipo: a.constructor.name,
      nombre: a.animationName ?? a.transitionProperty ?? a.id ?? "sin nombre",
      objetivo: a.effect?.target,
      selector: describir(a.effect?.target),
      estado: a.playState,
      retardo: t.delay,
      duracion: t.duration,
      iteraciones: t.iterations,
      total: t.activeDuration,
      progreso: t.progress,
    };
  });
}

function describir(el) {
  if (!el) return "-";
  const clases = [...el.classList].slice(0, 2).map((c) => "." + c).join("");
  return `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${clases}`;
}

console.table(inventario());

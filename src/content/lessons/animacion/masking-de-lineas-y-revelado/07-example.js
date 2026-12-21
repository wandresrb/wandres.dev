const split = SplitText.create(".titular", { type: "lines", linesClass: "linea" });

// Envolver cada linea en un contenedor que recorta
split.lines.forEach((linea) => {
  const envoltorio = document.createElement("div");
  envoltorio.className = "linea-mask";
  linea.parentNode.insertBefore(envoltorio, linea);
  envoltorio.appendChild(linea);
});

gsap.from(split.lines, {
  yPercent: 100,
  duration: 0.9,
  stagger: 0.12,
  ease: "power4.out",
});

// Ver el orden real de refresco de tus instancias
ScrollTrigger.getAll().forEach((t, i) => {
  console.log(i, t.vars.id ?? "sin-id", Math.round(t.start), t.vars.pin ? "FIJA" : "");
});

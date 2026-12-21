// Barrido defensivo antes de construir la ruta nueva
ScrollTrigger.getAll().forEach((t) => t.kill());
ScrollTrigger.clearScrollMemory();
ScrollTrigger.refresh();

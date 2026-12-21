const reloj = new EventTarget();
setInterval(() => reloj.dispatchEvent(new Event("tick")), 1000);
reloj.addEventListener("tick", () => render()); // la fuente empuja; tú reaccionas

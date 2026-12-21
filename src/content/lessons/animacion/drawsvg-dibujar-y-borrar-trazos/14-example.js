// Version manual con dasharray. Funciona, pero...
const trazo = document.querySelector("#firma");
const longitud = trazo.getTotalLength();

trazo.style.strokeDasharray = longitud;
trazo.style.strokeDashoffset = longitud;

gsap.to(trazo, { strokeDashoffset: 0, duration: 1.6, ease: "power1.inOut" });

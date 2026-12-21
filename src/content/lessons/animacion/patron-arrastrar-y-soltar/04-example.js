const lista = document.getElementById("lista");
const anuncios = document.getElementById("anuncios");
const UMBRAL = 5;

let arrastre = null;

lista.addEventListener("pointerdown", (e) => {
  const asa = e.target.closest(".asa");
  if (!asa || e.button !== 0) return;

  e.preventDefault();
  asa.setPointerCapture(e.pointerId);

  arrastre = {
    item: asa.closest(".item"),
    asa,
    puntero: e.pointerId,
    origenY: e.clientY,
    dy: 0,
    activo: false,
  };
});

lista.addEventListener("pointermove", (e) => {
  if (!arrastre || e.pointerId !== arrastre.puntero) return;

  arrastre.dy = e.clientY - arrastre.origenY;

  // Umbral: hasta que no se supera, esto todavia puede ser un clic.
  if (!arrastre.activo) {
    if (Math.abs(arrastre.dy) < UMBRAL) return;
    activar();
  }

  arrastre.item.style.transform = `translate3d(0, ${arrastre.dy}px, 0)`;
  reubicar(e.clientY);
});

function activar() {
  arrastre.activo = true;
  arrastre.item.dataset.arrastrando = "";
  // La capa se pide aqui y se suelta al terminar, no en la hoja de estilos.
  arrastre.item.style.willChange = "transform";
  anunciar(`${texto(arrastre.item)} levantado. Posición ${indice(arrastre.item) + 1} de ${lista.children.length}.`);
}

const texto = (el) => el.querySelector(".etiqueta").textContent.trim();
const indice = (el) => [...lista.children].indexOf(el);
const anunciar = (mensaje) => { anuncios.textContent = mensaje; };

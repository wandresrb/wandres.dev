async function recorrerYMedir() {
const alto = innerHeight;
const total = document.documentElement.scrollHeight;
for (let y = 0; y < total; y += alto * 0.8) {
    scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 900));   // dejar cargar lo diferido
}
scrollTo(0, 0);
await new Promise((r) => setTimeout(r, 900));
}

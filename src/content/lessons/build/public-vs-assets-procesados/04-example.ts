// Procesado: importas la fuente, recibes la URL del artefacto
import heroUrl from "./hero.png";
img.src = heroUrl; // -> /assets/hero.8b1d3e.png en el build

// Publico: escribes la ruta literal, Vite no la toca
nav.innerHTML = '<img src="/logo.png">';

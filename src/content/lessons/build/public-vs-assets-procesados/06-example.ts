// Trampa: ruta clavada a un asset de src. Parece ir en dev,
// 404 en el build porque el archivo se movio y llevo hash.
img.src = "/src/assets/hero.png";

// Correcto: import. Vite reescribe a /assets/hero.8b1d3e.png
import heroUrl from "./assets/hero.png";
img.src = heroUrl;

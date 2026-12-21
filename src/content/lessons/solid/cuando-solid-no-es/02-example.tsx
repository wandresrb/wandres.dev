---
// pagina .astro: HTML estatico por defecto, cero JavaScript...
import Buscador from "../components/Buscador"; // ...salvo esta isla de Solid
---
<article>{contenidoEstatico}</article>
<Buscador client:visible />   {/* solo ESTE trozo hidrata Solid */}

import { A } from "@solidjs/router";

// Al hacer hover o focus sobre el enlace, se dispara el preload de /productos/7
<A href={`/productos/${p.id}`}>{p.nombre}</A>

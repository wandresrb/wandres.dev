// app/producto/[id]/page.jsx  — componente de servidor
import { AnadirAlCarrito } from './anadir-al-carrito';

export default async function Pagina({ params }) {
  const producto = await db.producto(params.id);   // solo en el servidor

  return (
    <article>
      <h1>{producto.nombre}</h1>
      <Galeria imagenes={producto.imagenes} />       {/* servidor: 0 KB */}
      <Descripcion html={producto.descripcionHtml} /> {/* servidor: 0 KB */}

      {/* Unico componente de cliente: recibe dos valores primitivos */}
      <AnadirAlCarrito id={producto.id} precio={producto.precio} />

      <Resenas items={producto.resenas} />           {/* servidor: 0 KB */}
    </article>
  );
}

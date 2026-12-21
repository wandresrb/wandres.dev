import { Dynamic } from "solid-js/web";
import type { Component } from "solid-js";

type Bloque =
  | { tipo: "parrafo"; texto: string }
  | { tipo: "imagen"; src: string; alt: string }
  | { tipo: "cita"; texto: string; autor: string };

const Parrafo: Component<{ texto: string }> = (p) => <p>{p.texto}</p>;
const Imagen: Component<{ src: string; alt: string }> = (p) => (
  <img src={p.src} alt={p.alt} />
);
const Cita: Component<{ texto: string; autor: string }> = (p) => (
  <figure><blockquote>{p.texto}</blockquote><figcaption>{p.autor}</figcaption></figure>
);

const registro = {
  parrafo: Parrafo,
  imagen: Imagen,
  cita: Cita,
} satisfies Record<Bloque["tipo"], Component<any>>;

function RenderBloque(props: { bloque: Bloque }) {
  return <Dynamic component={registro[props.bloque.tipo]} {...props.bloque} />;
}

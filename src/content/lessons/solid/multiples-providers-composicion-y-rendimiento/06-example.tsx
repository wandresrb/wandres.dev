import { type ParentComponent, type JSX } from "solid-js";

function combinar(...proveedores: ParentComponent[]): ParentComponent {
  return (props) =>
    proveedores.reduceRight(
      (hijos, Prov) => <Prov>{hijos}</Prov>,
      (<>{props.children}</>) as JSX.Element,
    );
}

const Providers = combinar(SesionProvider, TemaProvider, CarritoProvider);

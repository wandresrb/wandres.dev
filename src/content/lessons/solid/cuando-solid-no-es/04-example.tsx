import { customElement } from "solid-element";
// registra un widget Solid como elemento nativo, usable desde React, Vue o HTML plano
customElement("tabla-veloz", { filas: [] }, (props) => <TablaVeloz filas={props.filas} />);
// en el JSX de React: <tabla-veloz filas={datos} /> — Solid solo donde de verdad paga

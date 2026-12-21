import { Dynamic } from "solid-js/web";

function Texto(props: { as?: string; children: JSX.Element }) {
  const [local, resto] = splitProps(props, ["as"]);
  return <Dynamic component={local.as ?? "span"} {...resto} />;
}
// <Texto as="h1">Título</Texto>  ->  <h1>Título</h1>

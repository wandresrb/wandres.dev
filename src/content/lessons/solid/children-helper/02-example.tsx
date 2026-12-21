import { children, type JSX } from "solid-js";

function Marco(props: { children: JSX.Element }) {
  const resueltos = children(() => props.children);
  return <section class="marco">{resueltos()}</section>;
}

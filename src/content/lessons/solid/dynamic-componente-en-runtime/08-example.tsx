import { Dynamic } from "solid-js/web";
import { splitProps, type ValidComponent, type ComponentProps } from "solid-js";

function Texto<T extends ValidComponent = "span">(
  props: { as?: T } & ComponentProps<T>,
) {
  const [propio, resto] = splitProps(props as { as?: T }, ["as"]);
  return <Dynamic component={propio.as ?? "span"} {...(resto as ComponentProps<T>)} />;
}

// <Texto as="a" href="/docs">Ir</Texto>  -> genera <a href="/docs">Ir</a>
// <Texto>solo texto</Texto>              -> genera <span>solo texto</span>

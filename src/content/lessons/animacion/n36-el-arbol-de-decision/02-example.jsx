import { useSpring, useTransition, animated } from "@react-spring/web";

function Panel({ abierto }) {
  const estilos = useSpring({
    x: abierto ? 0 : -320,
    opacity: abierto ? 1 : 0,
    config: { tension: 260, friction: 30 },
  });
  return <animated.aside style={estilos}>...</animated.aside>;
}

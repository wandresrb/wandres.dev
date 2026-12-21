import { motion, useMotionValue, useTransform, useSpring } from "motion/react";

export function TarjetaInclinada({ children }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotarX = useSpring(useTransform(y, [-120, 120], [8, -8]), { stiffness: 260, damping: 24 });
  const rotarY = useSpring(useTransform(x, [-120, 120], [-8, 8]), { stiffness: 260, damping: 24 });

  function mover(evento) {
    const caja = evento.currentTarget.getBoundingClientRect();
    x.set(evento.clientX - caja.left - caja.width / 2);
    y.set(evento.clientY - caja.top - caja.height / 2);
  }

  return (
    <motion.div
      style={{ rotateX: rotarX, rotateY: rotarY, transformPerspective: 600 }}
      onPointerMove={mover}
      onPointerLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.div>
  );
}

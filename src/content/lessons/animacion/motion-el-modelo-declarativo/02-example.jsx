import { motion } from "motion/react";

export function Aviso({ visible }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : -8 }}
      transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
      className="aviso"
    >
      Guardado
    </motion.div>
  );
}

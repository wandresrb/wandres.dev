const panel = {
  cerrado: { opacity: 0, x: "-100%" },
  abierto: { opacity: 1, x: "0%" },
};

<motion.aside variants={panel} initial="cerrado" animate={abierto ? "abierto" : "cerrado"} />

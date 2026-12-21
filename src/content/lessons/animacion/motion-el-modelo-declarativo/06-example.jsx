const lista = {
  oculta: {},
  visible: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } },
};
const item = {
  oculta: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
};

<motion.ul variants={lista} initial="oculta" animate="visible">
  {datos.map((d) => (
    <motion.li key={d.id} variants={item}>{d.texto}</motion.li>
  ))}
</motion.ul>

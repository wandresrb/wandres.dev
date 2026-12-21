const modo = senal('resumen');
const a = senal(1), b = senal(2), c = senal(3);

const vista = memo(() => {
  if (modo() === 'resumen') return a();
  if (modo() === 'detalle') return a() + b();
  return a() + b() + c();
});

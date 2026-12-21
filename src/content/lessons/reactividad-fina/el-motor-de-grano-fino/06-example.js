function contador() {
  const n = senal(0);
  console.log('esto se imprime UNA vez en toda la vida del componente');
  const boton = document.createElement('button');
  efecto(() => { boton.textContent = `Pulsado ${n()} veces`; });
  boton.onclick = () => n.set(n() + 1);
  return boton;
}

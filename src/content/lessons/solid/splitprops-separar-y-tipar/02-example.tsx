// ROTO: el rest lee y congela todas las props
function Boton(props) {
  const { variante, class: clase, ...resto } = props; // dispara todos los getters
  return <button class={`btn-${variante} ${clase}`} {...resto} />; // resto es una foto
}

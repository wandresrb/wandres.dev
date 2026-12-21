function Perfil() {
  let caja: HTMLDivElement | undefined;

  createEffect(() => {
    // el primer run ocurre despues del render:
    // `caja` ya apunta al div real, nunca a undefined
    console.log(caja?.offsetHeight);
  });

  return <div ref={caja}>contenido</div>;
}

// fijar el scroll antes del pintado evita el salto visible
createRenderEffect(() => {
  if (ref) ref.scrollTop = posicionGuardada();
});

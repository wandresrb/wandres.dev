const $$Tarjeta = createComponent(async ($$result, $$props, $$slots) => {
  const { titulo } = $$props;               // tus props desestructuradas
  return render`${maybeRenderHead()}
    <article${addAttribute(titulo, 'data-t')}>
      <h2>${titulo}</h2>
    </article>`;
});

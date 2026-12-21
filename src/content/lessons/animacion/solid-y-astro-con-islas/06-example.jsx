createEffect(() => {
  const modo = props.modo;
  const st = ScrollTrigger.create({ trigger: contenedor, scrub: modo === "scrub" ? 1 : false });
  onCleanup(() => st.kill());
});

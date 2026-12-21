createEffect(() => {
  const onScroll = () => setY(window.scrollY);
  window.addEventListener("scroll", onScroll);
  onCleanup(() => window.removeEventListener("scroll", onScroll));
});

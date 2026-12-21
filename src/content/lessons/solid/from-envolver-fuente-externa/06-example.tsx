const scrollY = from<number>((set) => {
  const onScroll = () => set(window.scrollY);
  window.addEventListener("scroll", onScroll, { passive: true });
  set(window.scrollY);                        // siembra el valor inicial
  return () => window.removeEventListener("scroll", onScroll);
});

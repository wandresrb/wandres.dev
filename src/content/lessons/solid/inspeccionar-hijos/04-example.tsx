const soloElementos = () =>
  resueltos.toArray().filter(
    (n): n is HTMLElement => n instanceof HTMLElement,
  );

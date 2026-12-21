gsap.context((self) => {
  gsap.from(".contenido", { autoAlpha: 0 });   // se recoge

  self.ignore(() => {
    // Una animacion global que no debe morir con este componente
    gsap.to(document.body, { backgroundColor: "#181825", duration: 0.4 });
  });
}, contenedor);

let tirar;
raiz((desechar) => {
  tirar = desechar;
  efecto(() => pintar(datos()));    // vive hasta que llamemos a tirar
});

// mucho despues
tirar();                             // todo lo creado dentro se destruye

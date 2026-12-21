const el = document.querySelector("input")!;
el.getAttribute("value");   // "" -> el atributo inicial del HTML
el.value = "hola";          // la PROPIEDAD viva cambia
el.getAttribute("value");   // sigue siendo "" -> el atributo no se movio

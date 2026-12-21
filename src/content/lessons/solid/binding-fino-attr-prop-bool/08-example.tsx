// Un elemento personalizado que consume datos complejos y refleja estado.
<mi-grafica
  prop:puntos={serie()}          // un array real, no su toString()
  prop:config={{ suave: true }}   // un objeto vivo por la propiedad
  attr:tema={tema()}              // un string que el componente lee del atributo
  bool:en-vivo={enVivo()}         // anade o quita el atributo en-vivo
/>

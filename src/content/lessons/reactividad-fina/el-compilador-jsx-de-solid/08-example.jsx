<div>
  <span>Total</span>                 {/* estatico, sin efecto */}
  <span>{lista().length}</span>      {/* llamada, se envuelve */}
  <span>{props.titulo}</span>        {/* propiedad, se envuelve */}
  <span>{CONSTANTE}</span>           {/* identificador simple, no se envuelve */}
</div>

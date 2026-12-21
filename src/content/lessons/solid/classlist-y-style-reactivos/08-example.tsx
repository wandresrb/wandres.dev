<div
  class:activa={esActiva()}          // un efecto propio, solo depende de esActiva
  class:cargando={estaCargando()}    // otro efecto independiente
  style:color={color()}              // un efecto por propiedad
  style:transform={`translateX(${x()}px)`}
/>

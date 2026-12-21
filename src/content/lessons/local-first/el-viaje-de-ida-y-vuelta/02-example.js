// Modelo aditivo de la latencia percibida, por terminos independientes
const percibida =
  cliente +        // captura del evento y preparacion de la peticion
  propagacion +    // distancia dividida por la velocidad en el medio
  transmision +    // tamano del mensaje dividido por el ancho de banda
  encolado +       // esperas en buffers intermedios y en el servidor
  procesamiento +  // el trabajo real que resuelve la peticion
  render;          // layout, pintura y composicion hasta el pixel

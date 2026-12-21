// Opacos: prueba y escribe.
{ format: 'depth24plus', depthWriteEnabled: true,  depthCompare: 'less' }

// Transparentes: prueba contra lo opaco, no escribe.
{ format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less' }

// Segundo pase de un pre-pass de profundidad: solo lo exactamente visible.
{ format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'equal' }

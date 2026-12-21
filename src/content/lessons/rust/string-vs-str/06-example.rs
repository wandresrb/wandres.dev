let saludo = "hola";               // &'static str: cero reservas, apunta al binario
let poseido = saludo.to_string();  // AHORA sí: copia esos bytes a un buffer propio en el heap

const v = new Float32Array(cpu);           // una vez, fuera del bucle
const pasoF = paso / 4;                    // paso en floats

for (let i = 0; i < objetos.length; i++) {
  v.set(objetos[i].matrizModelo, i * pasoF);
  v.set(objetos[i].matrizNormal, i * pasoF + 16);
}

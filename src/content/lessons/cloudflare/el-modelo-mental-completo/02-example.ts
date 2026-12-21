// Lo que el usuario percibe no es una distancia, es una suma de viajes.
const latenciaPercibida = rttUsuarioCompute + nViajes * rttComputeDatos;

// Con n = 1 el eje del usuario domina y conviene estar cerca de el.
// Con n = 6 el eje de los datos domina y estar cerca del usuario cuesta caro.

// Dos funciones de coste sobre magnitudes distintas
const costeDenso    = (profundidadMedia, elementos) => profundidadMedia * elementos;
const costeRelativo = (operacionesTotales) => operacionesTotales;

// Texto escrito de un tiron y apenas editado
costeDenso(2, 50000);        // 100000 unidades: la profundidad se mantiene baja
costeRelativo(52000);        // 52000 unidades: casi no hay historia

// Texto editado durante dos anos en los mismos parrafos
costeDenso(9, 50000);        // 450000 unidades: la subdivision se acumula
costeRelativo(1_800_000);    // 1800000 unidades: la historia domina

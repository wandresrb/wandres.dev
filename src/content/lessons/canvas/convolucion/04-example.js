const NUCLEOS = {
  identidad:  [0, 0, 0,  0, 1, 0,  0, 0, 0],
  caja:       [1, 1, 1,  1, 1, 1,  1, 1, 1],
  gaussiano:  [1, 2, 1,  2, 4, 2,  1, 2, 1],
  enfoque:    [0, -1, 0,  -1, 5, -1,  0, -1, 0],
  relieve:    [-2, -1, 0,  -1, 1, 1,  0, 1, 2],
  bordes:     [-1, -1, -1,  -1, 8, -1,  -1, -1, -1],
  sobelX:     [-1, 0, 1,  -2, 0, 2,  -1, 0, 1],
  sobelY:     [-1, -2, -1,  0, 0, 0,  1, 2, 1],
};

// Enfoque: suma 1, se normaliza solo
const enfocada = convolucionar(img, NUCLEOS.enfoque, 3);
// Bordes: suma 0, hay que dar divisor y sesgo
const conBordes = convolucionar(img, NUCLEOS.bordes, 3, 1, 128);

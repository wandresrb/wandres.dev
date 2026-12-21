const Pesos = medir({ struct: [['valores', { array: 'f32', n: 64 }]] }, 'uniform');
console.log(Pesos.size);   // 1024, no 256

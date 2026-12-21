const TAM = 64;
const n = 3_000_000;
const grupos = Math.ceil(n / TAM);   // 46875
pass.dispatchWorkgroups(grupos);

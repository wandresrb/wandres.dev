const nPot = 1 << Math.ceil(Math.log2(n));
const relleno = new Uint32Array(nPot - n).fill(0xffffffff);
device.queue.writeBuffer(bufClaves, n * 4, relleno);

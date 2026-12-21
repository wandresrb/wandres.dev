const N = 1_000_000;
const FLOTANTES = 8;                       // 32 bytes
const inicial = new Float32Array(N * FLOTANTES);
for (let i = 0; i < N; i++) {
  const o = i * FLOTANTES;
  inicial[o + 0] = (Math.random() - 0.5) * 10;   // pos.x
  inicial[o + 1] = (Math.random() - 0.5) * 10;   // pos.y
  inicial[o + 2] = (Math.random() - 0.5) * 10;   // pos.z
  inicial[o + 3] = 1 + Math.random() * 3;        // vida
  inicial[o + 4] = 0;                            // vel.x
  inicial[o + 5] = 0;                            // vel.y
  inicial[o + 6] = 0;                            // vel.z
  inicial[o + 7] = 0.5 + Math.random();          // masa
}

const bufParticulas = device.createBuffer({
  size: inicial.byteLength,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  mappedAtCreation: true,
});
new Float32Array(bufParticulas.getMappedRange()).set(inicial);
bufParticulas.unmap();

await staging.mapAsync(GPUMapMode.READ);
const vista = new Float32Array(staging.getMappedRange());
staging.unmap();
console.log(vista.length);        // 0
console.log(vista[0]);            // undefined

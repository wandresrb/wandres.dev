if (li == 0u) {
  total = suma;                // solo una escribe
}
workgroupBarrier();            // todas sincronizan
let t = total;                 // todas leen el mismo valor

const CANDIDATOS = 256;
const querySet = device.createQuerySet({
  label: "oclusion",
  type: "occlusion",
  count: CANDIDATOS,
});

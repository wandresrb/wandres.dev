const comun = /* wgsl */ `
  fn srgbALineal(c : vec3f) -> vec3f {
    return pow((c + 0.055) / 1.055, vec3f(2.4));
  }
`;

const modulo = device.createShaderModule({
  label: 'material pbr',
  code: comun + fuentePbr,
});

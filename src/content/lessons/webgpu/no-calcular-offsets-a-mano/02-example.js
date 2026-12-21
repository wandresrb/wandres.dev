const TIPOS = {
  f32: { align: 4,  size: 4  }, i32: { align: 4,  size: 4  },
  u32: { align: 4,  size: 4  },
  vec2f: { align: 8,  size: 8  },
  vec3f: { align: 16, size: 12 },
  vec4f: { align: 16, size: 16 },
  mat2x2f: { align: 8,  size: 16 }, mat3x2f: { align: 8,  size: 24 },
  mat4x2f: { align: 8,  size: 32 }, mat2x3f: { align: 16, size: 32 },
  mat3x3f: { align: 16, size: 48 }, mat4x3f: { align: 16, size: 64 },
  mat2x4f: { align: 16, size: 32 }, mat3x4f: { align: 16, size: 48 },
  mat4x4f: { align: 16, size: 64 },
};

const roundUp = (k, n) => Math.ceil(n / k) * k;

// espacio: 'uniform' | 'storage'
function medir(tipo, espacio) {
  if (typeof tipo === 'string') return TIPOS[tipo];

  if (tipo.array) {
    const e = medir(tipo.array, espacio);
    let stride = roundUp(e.align, e.size);
    if (espacio === 'uniform') stride = roundUp(16, stride);
    return { align: espacio === 'uniform' ? roundUp(16, e.align) : e.align,
             size: stride * tipo.n, stride };
  }

  // struct: array de [nombre, tipo]
  let offset = 0, align = 1;
  const campos = {};
  for (const [nombre, t] of tipo.struct) {
    const m = medir(t, espacio);
    const a = espacio === 'uniform' && (t.struct || t.array)
            ? roundUp(16, m.align) : m.align;
    offset = roundUp(a, offset);
    campos[nombre] = { offset, ...m };
    offset += m.size;
    align = Math.max(align, a);
  }
  return { align, size: roundUp(align, offset), campos };
}

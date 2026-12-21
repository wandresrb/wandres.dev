// src/lib/precio.test.ts
import { describe, it, expect } from 'vitest';
import { conIva } from './precio';

describe('conIva', () => {
  it('aplica el 21 por ciento por defecto', () => {
    expect(conIva(100)).toBe(121);
  });

  it('respeta un tipo explicito', () => {
    expect(conIva(100, 0.1)).toBe(110);
  });

  it('rechaza una base negativa', () => {
    expect(() => conIva(-1)).toThrow(RangeError);
  });
});

let fallos = 0;
const eq = (a, b, m) => {
  const ok = JSON.stringify(a) === JSON.stringify(b);
  if (!ok) { fallos++; console.log('FALLA', m, a, b); } else console.log('ok', m);
};

// Propagacion y corte por igualdad
{ const a = senal(1); const d = memo(() => a() * 2); const log = [];
  efecto(() => log.push(d())); a.set(2); a.set(2); a.set(3);
  eq(log, [2, 4, 6], 'propagacion con dedupe'); }

// Consistencia glitch-free en el rombo
{ const a = senal(1); const b = memo(() => a() + 1); const c = memo(() => a() * 10);
  const log = []; efecto(() => log.push(b() + c())); a.set(2);
  eq(log, [12, 23], 'rombo sin glitch'); }

// El memo corta la cascada
{ const a = senal(1); let n = 0; const par = memo(() => a() % 2 === 0);
  efecto(() => { par(); n++; });
  a.set(3); a.set(5); a.set(7); eq(n, 1, 'memo corta');
  a.set(2); eq(n, 2, 'memo repropaga si cambia'); }

// Dependencias condicionales
{ const cond = senal(true), x = senal('x'), y = senal('y'); const log = [];
  efecto(() => log.push(cond() ? x() : y()));
  y.set('Y2'); eq(log, ['x'], 'rama muerta no dispara');
  cond.set(false); eq(log, ['x', 'Y2'], 'cambia de rama');
  x.set('X3'); eq(log, ['x', 'Y2'], 'la rama vieja se desato'); }

// Lote
{ const a = senal(1), b = senal(2); let n = 0;
  efecto(() => { a(); b(); n++; });
  lote(() => { a.set(10); b.set(20); }); eq(n, 2, 'lote agrupa'); }

// Limpieza en cascada
{ const orden = [];
  const tirar = raiz((d) => { alLimpiar(() => orden.push('raiz'));
    efecto(() => { alLimpiar(() => orden.push('efecto')); }); return d; });
  tirar(); eq(orden, ['efecto', 'raiz'], 'cascada de limpieza'); }

// Limpieza entre reejecuciones
{ const a = senal(0); const log = [];
  raiz(() => efecto(() => { const v = a();
    alLimpiar(() => log.push('limpio ' + v)); log.push('corre ' + v); }));
  a.set(1); a.set(2);
  eq(log, ['corre 0', 'limpio 0', 'corre 1', 'limpio 1', 'corre 2'], 'limpieza por pasada'); }

// Pereza del memo
{ const a = senal(1); let c = 0; const m = memo(() => { c++; return a() * 2; });
  eq(c, 0, 'perezoso'); m(); a.set(2); eq(c, 1, 'escribir no recalcula');
  eq(m(), 4, 'valor correcto'); eq(c, 2, 'recalcula al leer'); }

// El estado intermedio corta una cadena entera
{ const a = senal(1); let c1 = 0, c2 = 0, n = 0;
  const m1 = memo(() => { c1++; return a() > 0; });
  const m2 = memo(() => { c2++; return m1() ? 'si' : 'no'; });
  efecto(() => { m2(); n++; }); a.set(2); a.set(3);
  eq([c1, c2, n], [3, 1, 1], 'QUIZA corta la cadena'); }

// Efecto que escribe: cascada dentro del mismo vaciado
{ const a = senal(0), b = senal(0); const log = [];
  efecto(() => { log.push('a=' + a()); if (a() < 3) b.set(a()); });
  efecto(() => log.push('b=' + b())); a.set(1);
  eq(log, ['a=0', 'b=0', 'a=1', 'b=1'], 'cascada'); }

// Leer sin rastrear
{ const a = senal(1), b = senal(1); let n = 0;
  efecto(() => { a(); sinSeguir(() => b()); n++; });
  b.set(5); eq(n, 1, 'sinSeguir no teje arista');
  a.set(5); eq(n, 2, 'la lectura seguida si'); }

console.log(fallos === 0 ? 'TODO OK' : fallos + ' FALLOS');

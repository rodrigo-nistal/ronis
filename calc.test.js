import test from 'node:test';
import assert from 'node:assert/strict';
import { bmr, objetivos, nutrientes, sumar, kcalPasos, kcalEntreno, proyeccion, tendencia, pendiente, calibrar, grasaNavy, rangoGrasa, historial, resumenSemana, balanceBueno, codificarAlimentos, decodificarAlimentos } from './calc.js';

test('compartir alimentos por enlace: ida y vuelta, y datos de fuera limpios', () => {
  const nevera = [
    { id: 'x', nombre: 'Yogur griego ñ 🥣', kcal: 97, proteina: 9, carbos: 3.6, grasas: 5, estimado: false, foto: 'data:image/jpeg;base64,AAAA' },
    { id: 'y', nombre: 'Aguacate', kcal: 160, proteina: 2, carbos: 8.5, grasas: 14.7, estimado: true },
    { id: 'z', nombre: 'Leche', kcal: 46, proteina: 3.2, carbos: 4.7, grasas: 1.6, unidad: 'ml' },
  ];
  const codigo = codificarAlimentos(nevera);
  assert.match(codigo, /^[A-Za-z0-9_-]+$/); // apto para URL
  const vuelta = decodificarAlimentos(`Mira esto https://rodrigo-nistal.github.io/ronis/#importar=${codigo}`);
  assert.deepEqual(vuelta, [
    { nombre: 'Yogur griego ñ 🥣', kcal: 97, proteina: 9, carbos: 3.6, grasas: 5, estimado: false, unidad: 'g' },
    { nombre: 'Aguacate', kcal: 160, proteina: 2, carbos: 8.5, grasas: 14.7, estimado: true, unidad: 'g' },
    { nombre: 'Leche', kcal: 46, proteina: 3.2, carbos: 4.7, grasas: 1.6, estimado: false, unidad: 'ml' },
  ]); // sin id ni foto
  assert.deepEqual(decodificarAlimentos(codigo), vuelta); // también solo el código
  assert.equal(decodificarAlimentos('hola'), null);
  assert.equal(decodificarAlimentos(''), null);
  const raro = codificarAlimentos([{ nombre: '  ' }, { nombre: 'X'.repeat(80), kcal: -5, proteina: 'abc', carbos: 1e9, grasas: 2 }]);
  assert.deepEqual(decodificarAlimentos(raro), [{ nombre: 'X'.repeat(40), kcal: 0, proteina: 0, carbos: 1000, grasas: 2, estimado: false, unidad: 'g' }]);
});

test('historial diario: comidas, quemadas y peso que se mantiene hasta el siguiente pesaje', () => {
  const p = { peso: 80, altura: 175, edad: 30, sexo: 'h', reposo: 1750, pasos: 8000, objetivo: 'deficit' }; // gasto base 2245
  const datos = {
    dias: { '2026-11-25': [{ kcal: 1800 }], '2026-11-27': [{ kcal: 1500 }, { kcal: 600 }] },
    hechos: { '2026-11-27': [{ kcal: 544 }] },
    pesos: { '2026-11-25': 79.5 },
  };
  const h = historial(p, datos, '2026-11-28');
  assert.deepEqual(h.map((d) => d.fecha), ['2026-11-28', '2026-11-27', '2026-11-26', '2026-11-25']);
  assert.deepEqual(h.map((d) => d.peso), [79.5, 79.5, 79.5, 79.5]); // sin pesajes nuevos, el peso se mantiene
  assert.deepEqual(h.map((d) => d.pesado), [false, false, false, true]);
  assert.equal(h[0].comidas, null); // hoy sin comidas → sin balance
  assert.equal(h[0].balance, null);
  const gasto = Math.round(1750 * 1.1 + 8000 * 79.5 * 0.0005); // con el peso de ese día
  assert.deepEqual([h[1].comidas, h[1].quemadas, h[1].balance], [2100, gasto + 544, 2100 - gasto - 544]);
  assert.equal(h[3].balance, 1800 - gasto);
  assert.equal(historial(p, {}, '2026-11-28').length, 0);
  assert.equal(historial(p, { pesos: { '2026-01-01': 80 } }, '2026-11-28', 30).length, 30); // máximo n días

  const r = resumenSemana(h);
  assert.equal(r.dias, 2);
  assert.equal(r.balance, h[1].balance + h[3].balance);
  assert.equal(r.comidas, 1950);
  assert.equal(resumenSemana([]), null);

  assert.ok(balanceBueno('deficit', -300) && !balanceBueno('deficit', 100));
  assert.ok(balanceBueno('superavit', 250) && !balanceBueno('superavit', -50));
  assert.ok(balanceBueno('mantener', 150) && !balanceBueno('mantener', -400));
});

test('% de grasa (Marina de EE. UU.) y gasto en reposo con masa magra', () => {
  assert.equal(grasaNavy({ sexo: 'h', altura: 175, cuello: 38, cintura: 85 }), 16.9);
  assert.equal(grasaNavy({ sexo: 'm', altura: 165, cuello: 32, cintura: 72, cadera: 98 }), 27.4);
  assert.equal(grasaNavy({ sexo: 'h', altura: 175, cuello: 40, cintura: 38 }), null); // cintura menor que el cuello
  assert.equal(rangoGrasa('h', 16.9), 'Fitness');
  assert.equal(rangoGrasa('m', 27.4), 'Normal');
  assert.equal(bmr({ peso: 80, altura: 175, edad: 30, sexo: 'h', grasa: 17 }), 1804); // Katch-McArdle: 370 + 21,6 × 66,4
});

const fecha = (i) => new Date(Date.UTC(2026, 10, 1 + i)).toISOString().slice(0, 10);

test('tendencia suaviza los picos de agua', () => {
  const t = tendencia([[fecha(0), 80], [fecha(1), 81], [fecha(2), 80]]);
  assert.equal(t[1][2].toFixed(3), '80.100');
  assert.ok(t[2][2] > 80 && t[2][2] < 80.1);
  assert.equal(pendiente([[0, 80], [7, 79.3], [14, 78.6]]).toFixed(6), '-0.100000');
});

test('calibración con el peso real', () => {
  const p = { peso: 80, altura: 175, edad: 30, sexo: 'h', reposo: 1750, pasos: 8000, objetivo: 'deficit' }; // gasto app 2245
  const pesos = [0, 4, 7, 11, 14, 18, 21].map((d) => [fecha(d), 80 - 0.06 * d]); // −0,42 kg/semana
  const comidas = Object.fromEntries(Array.from({ length: 22 }, (_, d) => [fecha(d), 1805]));
  const r = calibrar(p, pesos, comidas, {}, fecha(21));
  assert.equal(r.gastoReal, Math.round(1805 + 0.06 * 7700)); // 2267
  assert.equal(r.correccion, 20);
  assert.equal(objetivos({ ...p, correccion: r.correccion }).kcal, 1805 + 20);
  // datos insuficientes → explica qué falta
  assert.match(calibrar(p, pesos.slice(0, 3), comidas, {}, fecha(21)).motivo, /4 pesajes/);
  assert.match(calibrar(p, pesos, {}, {}, fecha(21)).motivo, /10 días/);
});

test('gasto en reposo (Mifflin-St Jeor)', () => {
  assert.equal(bmr({ peso: 80, altura: 175, edad: 30, sexo: 'h' }), 1749);
  assert.equal(bmr({ peso: 60, altura: 165, edad: 30, sexo: 'm' }), 1320);
});

test('pasos y entrenamientos', () => {
  assert.equal(kcalPasos(8000, 80), 320);
  assert.equal(kcalPasos(undefined, 80), 0);
  assert.equal(kcalEntreno(7.8, 80, 60), 544); // boxeo 1 h con 80 kg
});

test('objetivo diario: reposo + pasos + entreno del día, priorizando músculo', () => {
  const p = { peso: 80, altura: 175, edad: 30, sexo: 'h', reposo: 1750, pasos: 8000 }; // gasto base 2245
  // déficit: 5,5 kcal/kg (~0,5 % del peso/semana), proteína 2,2 g/kg, grasa mínima 0,8 g/kg
  assert.deepEqual(objetivos({ ...p, objetivo: 'deficit' }), { kcal: 1805, proteina: 176, carbos: 131, grasas: 64 });
  assert.equal(objetivos({ ...p, objetivo: 'deficit' }, 544).kcal, 2349); // el entreno se suma entero
  assert.equal(objetivos({ ...p, objetivo: 'mantener' }).kcal, 2245);
  assert.deepEqual(objetivos({ ...p, objetivo: 'superavit' }), { kcal: 2465, proteina: 144, carbos: 319, grasas: 68 });
  assert.equal(objetivos({ ...p, objetivo: 'deficit', ajuste: 500 }).kcal, 1745); // kcal elegidas por el usuario
  assert.equal(objetivos({ ...p, objetivo: 'superavit', ajuste: 300 }, 544).kcal, 2245 + 544 + 300);
});

test('proyección mes a mes de músculo y grasa', () => {
  const p = { peso: 80, altura: 175, edad: 30, sexo: 'h', reposo: 1750, pasos: 8000, experiencia: 'intermedio' };
  const r2 = (x) => Math.round(x * 100) / 100;
  const def = proyeccion({ ...p, objetivo: 'deficit' }); // -440 kcal/día
  assert.deepEqual([r2(def[0].musculo), r2(def[0].grasa)], [-0.17, -1.54]);
  assert.equal(def.length, 6);
  assert.equal(r2(def[5].grasa), r2(def[0].grasa * 6));
  const vol = proyeccion({ ...p, objetivo: 'superavit' }); // +220 kcal/día ≈ 0,86 kg/mes, tope músculo 0,48
  assert.deepEqual([r2(vol[0].musculo), r2(vol[0].grasa)], [0.48, 0.38]);
  const novato = proyeccion({ ...p, objetivo: 'superavit', experiencia: 'principiante' });
  assert.ok(novato[0].musculo > vol[0].musculo && novato[0].grasa < vol[0].grasa);
  // días de gimnasio: cuantos más (hasta 3), menos músculo se pierde y más se gana
  const defPor = (fuerza) => proyeccion({ ...p, objetivo: 'deficit', fuerza })[0].musculo;
  assert.ok(defPor(0) < defPor(1) && defPor(1) < defPor(2) && defPor(2) < defPor(3));
  assert.equal(defPor(3), defPor(5)); // más de 3 días no protege más
  assert.equal(r2(defPor(0)), r2(-1.714 * (0.0995 + 0.2)));
  assert.equal(proyeccion({ ...p, objetivo: 'superavit', fuerza: 0 })[0].musculo, 0); // sin gimnasio, todo a grasa
  const recomp = proyeccion({ ...p, objetivo: 'mantener' });
  assert.equal(r2(recomp[0].peso), 80);
  assert.ok(recomp[0].musculo > 0 && recomp[0].grasa < 0);
});

test('el déficit nunca pasa del 25 % del gasto', () => {
  const p = { peso: 120, altura: 160, edad: 60, sexo: 'm', reposo: 1200, pasos: 0, objetivo: 'deficit' };
  assert.equal(objetivos(p).kcal, Math.round(1320 * 0.75));
});

test('nutrientes de una comida con aceite', () => {
  const pollo = { kcal: 120, proteina: 23, carbos: 0, grasas: 2.6 };
  assert.deepEqual(nutrientes([{ food: pollo, gramos: 150 }], 5), { kcal: 225, proteina: 35, carbos: 0, grasas: 9 });
});

test('sumar comidas del día', () => {
  assert.deepEqual(sumar([{ kcal: 100, proteina: 10, carbos: 5, grasas: 1 }, { kcal: 50, proteina: 0, carbos: 10, grasas: 2 }]),
    { kcal: 150, proteina: 10, carbos: 15, grasas: 3 });
});

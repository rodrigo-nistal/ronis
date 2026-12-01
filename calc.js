// Cálculos puros: sin DOM, para poder probarlos con `node --test`.
// Todo prioriza conservar o ganar masa muscular.
const PROTEINA = { deficit: 2.2, mantener: 2, superavit: 1.8 }; // g por kg de peso
// Músculo que se puede ganar al mes con buen entreno de fuerza, en fracción del peso (modelo de Alan Aragon).
const MUSCULO_MES = { principiante: 0.01, intermedio: 0.006, avanzado: 0.003 };
const KCAL_KG = 7700; // kcal por kg de peso corporal ganado o perdido
// Estímulo de fuerza según los días de gimnasio a la semana (0 = nada, 1 = máximo). A partir de 3 días apenas mejora.
const ESTIMULO = [0, 0.5, 0.85, 1];
export const estimulo = (dias = 3) => ESTIMULO[Math.min(3, Math.max(0, Math.round(dias)))];
// Aceite que se suele añadir (g) según la preparación; el usuario lo puede cambiar.
export const PREPARACION = { crudo: 0, plancha: 5, horno: 5, airfryer: 0, cocido: 0, frito: 15 };
// Intensidad típica (MET, Compendium of Physical Activities) de cada tipo de entrenamiento.
export const ENTRENOS = {
  boxeo: { nombre: 'Boxeo', emoji: '🥊', met: 7.8 },
  pesas: { nombre: 'Pesas', emoji: '🏋️', met: 5 },
  correr: { nombre: 'Correr', emoji: '🏃', met: 9.8 },
  ciclismo: { nombre: 'Ciclismo', emoji: '🚴', met: 7.5 },
  natacion: { nombre: 'Natación', emoji: '🏊', met: 7 },
  futbol: { nombre: 'Fútbol', emoji: '⚽', met: 7 },
  padel: { nombre: 'Pádel', emoji: '🎾', met: 6 },
  hiit: { nombre: 'HIIT', emoji: '🔥', met: 8 },
  escalada: { nombre: 'Escalada', emoji: '🧗', met: 8 },
  baile: { nombre: 'Baile', emoji: '💃', met: 5 },
  yoga: { nombre: 'Yoga', emoji: '🧘', met: 2.5 },
  otro: { nombre: 'Otro', emoji: '⭐', met: 6 },
};

const CERO = () => ({ kcal: 0, proteina: 0, carbos: 0, grasas: 0 });

// Katch-McArdle si se conoce el % de grasa (usa la masa magra, más preciso); si no, Mifflin-St Jeor.
export const bmr = ({ peso, altura, edad, sexo, grasa }) => (grasa > 0
  ? Math.round(370 + 21.6 * peso * (1 - grasa / 100))
  : Math.round(10 * peso + 6.25 * altura - 5 * edad + (sexo === 'h' ? 5 : -161)));

// % de grasa con el método de la Marina de EE. UU. (medidas en cm). null si las medidas no cuadran.
export function grasaNavy({ sexo, altura, cuello, cintura, cadera }) {
  const lg = Math.log10;
  const d = sexo === 'h'
    ? 1.0324 - 0.19077 * lg(cintura - cuello) + 0.15456 * lg(altura)
    : 1.29579 - 0.35004 * lg(cintura + cadera - cuello) + 0.221 * lg(altura);
  const g = 495 / d - 450;
  return Number.isFinite(g) && g >= 2 && g <= 60 ? Math.round(g * 10) / 10 : null;
}

// Rangos del American Council on Exercise: [límite superior, nombre].
export const RANGOS_GRASA = {
  h: [[6, 'Esencial'], [14, 'Atlético'], [18, 'Fitness'], [25, 'Normal'], [Infinity, 'Alto']],
  m: [[14, 'Esencial'], [21, 'Atlético'], [25, 'Fitness'], [32, 'Normal'], [Infinity, 'Alto']],
};
export const rangoGrasa = (sexo, g) => RANGOS_GRASA[sexo].find(([max]) => g < max)[1];

// ~0,0005 kcal por paso y kg de peso (unas 40 kcal cada 1.000 pasos con 80 kg).
export const kcalPasos = (pasos, peso) => Math.round((pasos || 0) * peso * 0.0005);

// MET neto (se resta el reposo, que ya cuenta en el gasto base) × kg × horas.
export const kcalEntreno = (met, peso, minutos) => Math.round((met - 1) * peso * (minutos / 60));

// Gasto de un día sin entreno. ×1,1: energía de digerir la comida. correccion: la del autoajuste con el peso real.
export const gastoBase = (p) => (p.reposo > 0 ? p.reposo : bmr(p)) * 1.1 + kcalPasos(p.pasos, p.peso) + (p.correccion || 0);

// kcal/día recomendadas: déficit ~0,5 % del peso por semana (máx. 25 % del gasto); superávit limpio (+10 %, máx. 350).
export function recomendado(objetivo, gasto, peso) {
  const k = { deficit: Math.min(peso * 5.5, gasto * 0.25), superavit: Math.min(gasto * 0.1, 350) }[objetivo] || 0;
  return Math.round(k / 10) * 10;
}

// kcal/día con signo (negativo en déficit): las que elige el usuario o, si no pone nada, las recomendadas.
export function ajusteDiario(p) {
  if (p.objetivo === 'mantener') return 0;
  const k = p.ajuste > 0 ? p.ajuste : recomendado(p.objetivo, gastoBase(p), p.peso);
  return p.objetivo === 'deficit' ? -k : k;
}

// extra: kcal de los entrenamientos marcados ese día (se suman enteras: el ajuste es fijo).
export function objetivos(p, extra = 0) {
  const kcal = Math.round(gastoBase(p) + extra + ajusteDiario(p));
  const proteina = Math.round(p.peso * PROTEINA[p.objetivo]);
  const grasas = Math.round(Math.max(p.peso * 0.8, (kcal * 0.25) / 9)); // mínimo 0,8 g/kg por salud hormonal
  const carbos = Math.max(0, Math.round((kcal - proteina * 4 - grasas * 9) / 4));
  return { kcal, proteina, carbos, grasas };
}

// Cambio acumulado de músculo y grasa (kg) mes a mes, con la proteína indicada y p.fuerza días de gimnasio por semana.
// shortcut: modelo lineal que ignora la adaptación del metabolismo; vale como guía, revisar el peso real cada 2-3 semanas.
export function proyeccion(p, meses = 6) {
  const aj = ajusteDiario(p), total = (Math.abs(aj) * 30) / KCAL_KG, s = estimulo(p.fuerza);
  const tope = p.peso * MUSCULO_MES[p.experiencia || 'intermedio'] * s; // sin estímulo de fuerza no se gana músculo
  let musculo, grasa;
  if (aj < 0) {
    const ritmo = (total / 4.3 / p.peso) * 100; // % del peso perdido por semana
    // cuanto más rápido, más músculo se pierde; sin fuerza, ~20 % más del peso perdido es músculo
    let parteMusculo = Math.min(0.4, Math.max(0.05, 0.3 * ritmo - 0.05)) + 0.2 * (1 - s);
    if (p.experiencia === 'principiante') parteMusculo = Math.max(0, parteMusculo - 0.1 * s);
    musculo = -total * parteMusculo;
    grasa = -total * (1 - parteMusculo);
  } else if (aj > 0) {
    musculo = Math.min(tope, total); // lo que sobra del superávit se guarda como grasa
    grasa = total - musculo;
  } else {
    musculo = tope * 0.3; // recomposición: algo de músculo a cambio de grasa, mismo peso
    grasa = -musculo;
  }
  return Array.from({ length: meses }, (_, i) => ({
    mes: i + 1, musculo: musculo * (i + 1), grasa: grasa * (i + 1), peso: p.peso + (musculo + grasa) * (i + 1),
  }));
}

// ---------- Peso real ----------
const DIA = 86400000;
export const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DIA);

// Tendencia: media móvil exponencial (10 % por día) para que el agua y la sal de un día no engañen.
// pesos: [[fecha 'YYYY-MM-DD', kg], ...] ordenados por fecha → [[fecha, kg, tendencia], ...]
export function tendencia(pesos) {
  let t;
  return pesos.map(([f, kg], i) => {
    t = i === 0 ? kg : t + (1 - 0.9 ** diasEntre(pesos[i - 1][0], f)) * (kg - t);
    return [f, kg, t];
  });
}

// Pendiente por mínimos cuadrados de [[x, y], ...].
export function pendiente(puntos) {
  const n = puntos.length, mx = puntos.reduce((s, [x]) => s + x, 0) / n, my = puntos.reduce((s, [, y]) => s + y, 0) / n;
  const den = puntos.reduce((s, [x]) => s + (x - mx) ** 2, 0);
  return den ? puntos.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / den : 0;
}

// Gasto real = lo que comes de media − lo que cambia tu peso (×7.700 kcal/kg), en las últimas 4 semanas.
// pesos: como en tendencia; comidas: { fecha: kcal comidas ese día }; entrenos: { fecha: kcal de entreno marcadas }.
export function calibrar(p, pesos, comidas, entrenos, hoy) {
  const desde = (f) => diasEntre(f, hoy) <= 28;
  const ps = pesos.filter(([f]) => desde(f));
  if (ps.length < 4) return { motivo: `Necesito al menos 4 pesajes en las últimas 4 semanas (llevas ${ps.length}).` };
  const span = diasEntre(ps[0][0], ps.at(-1)[0]);
  if (span < 14) return { motivo: `Necesito 2 semanas de pesajes (llevas ${span} días).` };
  const dias = Array.from({ length: span + 1 }, (_, i) => new Date(Date.parse(ps[0][0]) + i * DIA).toISOString().slice(0, 10));
  const registrados = dias.filter((f) => comidas[f] > 0);
  if (registrados.length < 10) return { motivo: `Registra todo lo que comes al menos 10 días entre pesajes (llevas ${registrados.length}).` };
  const ingesta = registrados.reduce((s, f) => s + comidas[f], 0) / registrados.length;
  const kgDia = pendiente(ps.map(([f, kg]) => [diasEntre(ps[0][0], f), kg]));
  const gastoReal = ingesta - kgDia * KCAL_KG;
  const gastoApp = gastoBase(p) + dias.reduce((s, f) => s + (entrenos[f] || 0), 0) / dias.length;
  const correccion = Math.max(-600, Math.min(600, Math.round(((p.correccion || 0) + gastoReal - gastoApp) / 10) * 10));
  return {
    gastoReal: Math.round(gastoReal), gastoApp: Math.round(gastoApp), correccion,
    kgSemana: kgDia * 7, previstoSemana: (ajusteDiario(p) * 7) / KCAL_KG, pesajes: ps.length, dias: registrados.length,
  };
}

// ---------- Historial diario ----------
// Un día por fila, del más reciente al más antiguo, desde el primer día con datos (máximo n días).
// El peso de cada día es el último pesaje hasta esa fecha: no cambia hasta que se registra otro.
// shortcut: las kcal quemadas usan el perfil actual (con el peso de ese día); si cambias reposo o pasos, cambian también los días pasados.
export function historial(p, { dias = {}, hechos = {}, pesos = {} }, hoy, n = 30) {
  const fechas = [...Object.keys(dias), ...Object.keys(hechos), ...Object.keys(pesos)].filter((f) => f <= hoy).sort();
  if (!fechas.length) return [];
  const pesados = Object.keys(pesos).sort();
  return Array.from({ length: Math.min(diasEntre(fechas[0], hoy), n - 1) + 1 }, (_, i) => {
    const fecha = new Date(Date.parse(hoy) - i * DIA).toISOString().slice(0, 10);
    const ultima = pesados.filter((f) => f <= fecha).at(-1);
    const peso = ultima ? pesos[ultima] : p.peso;
    const comidas = dias[fecha]?.length ? Math.round(sumar(dias[fecha]).kcal) : null;
    const entreno = (hechos[fecha] || []).reduce((s, h) => s + h.kcal, 0);
    const quemadas = Math.round(gastoBase({ ...p, peso }) + entreno);
    return { fecha, comidas, quemadas, entreno, balance: comidas == null ? null : comidas - quemadas, peso, pesado: ultima === fecha };
  });
}

// Medias de los últimos 7 días con comidas registradas y balance acumulado (kg ≈ balance / 7.700).
export function resumenSemana(h) {
  const d = h.slice(0, 7).filter((x) => x.comidas != null);
  if (!d.length) return null;
  const media = (k) => Math.round(d.reduce((s, x) => s + x[k], 0) / d.length);
  const balance = d.reduce((s, x) => s + x.balance, 0);
  return { dias: d.length, comidas: media('comidas'), quemadas: media('quemadas'), balance, kg: balance / KCAL_KG };
}

// ¿Ese balance va en la dirección del objetivo? (mantener: ±200 kcal)
export const balanceBueno = (objetivo, b) => (objetivo === 'deficit' ? b <= 0 : objetivo === 'superavit' ? b >= 0 : Math.abs(b) <= 200);

// ---------- Compartir alimentos por enlace ----------
// Nombre y valores por 100 g (sin fotos) en JSON compacto codificado en base64 apto para URL.
export function codificarAlimentos(lista) {
  const json = JSON.stringify(lista.map((a) => [a.nombre, a.kcal, a.proteina, a.carbos, a.grasas, a.estimado ? 1 : 0, a.unidad === 'ml' ? 1 : 0]));
  return btoa(String.fromCharCode(...new TextEncoder().encode(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Acepta el enlace entero o solo el código. Devuelve null si no es válido. Los datos vienen de fuera: se limpian.
export function decodificarAlimentos(texto) {
  const codigo = String(texto ?? '').match(/importar=([A-Za-z0-9_-]+)/)?.[1] ?? String(texto ?? '').trim();
  try {
    const bin = atob(codigo.replace(/-/g, '+').replace(/_/g, '/'));
    const lista = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    if (!Array.isArray(lista)) return null;
    const n = (v) => Math.max(0, Math.min(1000, Math.round((Number(v) || 0) * 10) / 10));
    const ok = lista.slice(0, 300).filter((x) => Array.isArray(x) && typeof x[0] === 'string' && x[0].trim());
    return ok.length ? ok.map(([nombre, kcal, proteina, carbos, grasas, estimado, ml]) =>
      ({ nombre: nombre.trim().slice(0, 40), kcal: n(kcal), proteina: n(proteina), carbos: n(carbos), grasas: n(grasas), estimado: Boolean(estimado), unidad: ml ? 'ml' : 'g' })) : null;
  } catch {
    return null;
  }
}

// items: [{ food: valores por 100 g, gramos }]; el aceite cuenta como grasa pura (9 kcal/g).
export function nutrientes(items, aceite = 0) {
  const t = CERO();
  for (const { food, gramos } of items) for (const k in t) t[k] += (food[k] * gramos) / 100;
  t.kcal += aceite * 9;
  t.grasas += aceite;
  for (const k in t) t[k] = Math.round(t[k]);
  return t;
}

export function sumar(lista) {
  const t = CERO();
  for (const x of lista) for (const k in t) t[k] += x[k] || 0;
  return t;
}

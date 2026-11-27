import {
  bmr, objetivos, nutrientes, sumar, kcalEntreno, gastoBase, recomendado, ajusteDiario, proyeccion,
  tendencia, calibrar, diasEntre, grasaNavy, rangoGrasa, RANGOS_GRASA, PREPARACION, ENTRENOS,
} from './calc.js';
import { analizarFoto, sugerirRecetas, mensajeError } from './ai.js';
import { mascota, cinta } from './mascota.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const hoy = () => new Date().toLocaleDateString('sv'); // YYYY-MM-DD local
const uid = () => crypto.randomUUID();
const fmt = (n) => new Intl.NumberFormat('es', { useGrouping: 'always' }).format(n);
const num = (v) => Math.max(0, Number.isFinite(+v) ? +v : 0);
const r1 = (v) => Math.round(num(v) * 10) / 10;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const tono = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

const P = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  casa: P('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  nevera: P('<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M5 10h14M9 6v1M9 13v3"/>'),
  gorro: P('<path d="M7 14a4 4 0 1 1 1.5-7.7A4.5 4.5 0 0 1 16 5.5a4 4 0 1 1 1 8.5v5H7z"/><path d="M7 17h10"/>'),
  usuario: P('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  escanear: P('<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 12h8"/>'),
  codigo: P('<path d="M4 6v12M7 6v12M11 6v12M14 6v12M17 6v12M20 6v12"/>'),
  camara: P('<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>'),
  caja: P('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>'),
  chevron: P('<path d="M9 6l6 6-6 6"/>'),
  mas: P('<path d="M12 5v14M5 12h14"/>'),
  check: P('<path d="M5 12l5 5 9-10"/>'),
  carro: P('<circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/><path d="M3 4h2l2.5 11h11L21 8H6.5"/>'),
  hoja: P('<path d="M5 19C5 10 11 5 20 5c0 9-5 15-14 15zM5 19l8-8"/>'),
  llama: P('<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-6 1-9z"/>'),
  marcador: P('<path d="M6 3h12v18l-6-4-6 4z"/>'),
  gota: P('<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>'),
  cerrar: P('<path d="M6 6l12 12M18 6L6 18"/>'),
  regla: P('<circle cx="8" cy="5" r="2"/><path d="M6 21v-6H5V10a3 3 0 0 1 6 0v5h-1v6M17 3v18M15 3h4M15 21h4"/>'),
  bascula: P('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 9a5 5 0 0 1 8 0l-3 2"/>'),
  tarta: P('<path d="M4 21V12h16v9zM4 16c2 1 4 1 6 0s4-1 6 0 3 1 4 0M12 12V8M12 5v.01"/>'),
  correr: P('<circle cx="14" cy="4" r="2"/><path d="M6 20l4-5 3 2 1-5 3 3h3M9 9l3-2 2 1 0 4"/>'),
  llave: P('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>'),
  pesa: P('<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>'),
  cinta: P('<ellipse cx="12" cy="9" rx="9" ry="4"/><path d="M3 9v5c0 2.2 4 4 9 4s9-1.8 9-4V9M8 17v-2M12 18v-3M16 17v-2"/>'),
  plancha: P('<path d="M3 14h18l-2 5H5zM8 10c0-2 1-2 1-4M12 10c0-2 1-2 1-4M16 10c0-2 1-2 1-4"/>'),
  horno: P('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/><rect x="7" y="12" width="10" height="5" rx="1"/>'),
  airfryer: P('<path d="M6 21h12l1-14a5 5 0 0 0-5-4h-4a5 5 0 0 0-5 4z"/><path d="M8 11h8v6H8z"/>'),
  cocido: P('<path d="M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM2 10h2M20 10h2M9 4c0 2 1 2 1 4M14 4c0 2 1 2 1 4"/>'),
  sarten: P('<circle cx="10" cy="13" r="6"/><path d="M16 13h6"/>'),
};
const PREP_TXT = { crudo: ['Crudo', 'hoja'], plancha: ['Plancha', 'plancha'], horno: ['Horno', 'horno'], airfryer: ['Air fryer', 'airfryer'], cocido: ['Cocido', 'cocido'], frito: ['Frito', 'sarten'] };
const FRASES = {
  etiqueta: ['Leyendo la etiqueta…', 'Buscando los valores por 100 g…', 'Apuntando las proteínas…'],
  producto: ['Mirando el producto…', 'Estimando calorías…', 'Calculando macros…'],
  receta: ['Abriendo la nevera…', 'Cuadrando las calorías…', 'Probando combinaciones…', 'Afinando la receta…'],
  mascota: ['¡Bebe agua! 💧', 'La proteína es tu amiga 💪', 'Corbata lista, nevera llena 👔', '¿Has registrado la merienda?', 'Hoy toca algo rico 🍳'],
};

// ---------- Estado ----------
// shortcut: todo va en localStorage (~5 MB) con fotos en miniatura; pasar a IndexedDB si la nevera supera ~100 alimentos.
const S = Object.assign({ perfil: null, nevera: [], dias: {}, favoritas: [], recetas: [], entrenos: [], hechos: {}, pesos: {}, medidas: {} }, JSON.parse(localStorage.getItem('ronis') || '{}'));
function guardar() {
  try { localStorage.setItem('ronis', JSON.stringify(S)); return true; }
  catch { toast('No queda espacio para guardar. Borra algún alimento de la nevera.'); return false; }
}
const alimento = (id) => S.nevera.find((a) => a.id === id);
const comidasHoy = () => S.dias[hoy()] || [];
const hechosHoy = () => S.hechos[hoy()] || [];
const kcalEntrenoHoy = () => hechosHoy().reduce((s, h) => s + h.kcal, 0);
const meta = () => (S.perfil ? objetivos(S.perfil, kcalEntrenoHoy()) : { kcal: 2000, proteina: 100, carbos: 250, grasas: 65 });
const emoji = (x) => (ENTRENOS[x.tipo] || ENTRENOS.otro).emoji;
const dec = (v, n = 1) => v.toFixed(n).replace('.', ',');
const seriePesos = () => tendencia(Object.entries(S.pesos).sort(([a], [b]) => (a < b ? -1 : 1)));
const kcalPorDia = () => Object.fromEntries(Object.entries(S.dias).map(([f, cs]) => [f, sumar(cs).kcal]));
const entrenoPorDia = () => Object.fromEntries(Object.entries(S.hechos).map(([f, hs]) => [f, hs.reduce((s, h) => s + h.kcal, 0)]));
function restante() {
  const o = meta(), t = sumar(comidasHoy());
  return Object.fromEntries(Object.keys(o).map((k) => [k, Math.max(0, o[k] - t[k])]));
}

// ---------- Utilidades de interfaz ----------
let toastT;
function toast(txt) {
  const el = $('#toast'); el.textContent = txt; el.classList.add('ver');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('ver'), 2600);
}
function contar(el, fin) {
  const ini = +el.dataset.v || 0, t0 = performance.now();
  el.dataset.v = fin;
  const paso = (t) => {
    const p = Math.min(1, (t - t0) / 1000), e = 1 - (1 - p) ** 3;
    el.textContent = fmt(Math.round(ini + (fin - ini) * e));
    if (p < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
function estadoMascota(clase) {
  for (const m of $$('.mascota')) {
    m.classList.remove('salta', 'piensa', 'preocupada');
    if (clase) m.classList.add(clase);
    if (clase === 'salta') m.addEventListener('animationend', () => { m.classList.remove('salta'); renderHoy(); }, { once: true });
  }
}
const foto = (a, clase = '') => (a?.foto ? `<img class="mini ${clase}" src="${a.foto}" alt="">` : `<span class="mini ${clase}">🍽️</span>`);
const vacio = (txt) => `<p class="vacio aparece">${txt}</p>`;
function momento(ts) {
  const h = new Date(ts).getHours();
  return h < 11 ? 'Desayuno' : h < 13 ? 'Almuerzo' : h < 17 ? 'Comida' : h < 20 ? 'Merienda' : 'Cena';
}
let fraseT;
function cargando(on, frases = []) {
  $('#cargando').hidden = !on;
  clearInterval(fraseT);
  estadoMascota(on ? 'piensa' : '');
  if (!on) return renderHoy();
  let i = 0;
  const p = $('#cargando-texto');
  const poner = () => { p.textContent = frases[i++ % frases.length]; p.style.animation = 'none'; p.offsetWidth; p.style.animation = ''; };
  poner(); fraseT = setInterval(poner, 1900);
}
async function reducir(file, max, calidad) {
  const img = await createImageBitmap(file);
  const s = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', calidad);
}

// ---------- Vistas ----------
function ir(vista) {
  for (const s of $$('.vista')) s.classList.toggle('activa', s.id === vista);
  for (const b of $$('[data-ir]')) b.classList.toggle('activa', b.dataset.ir === vista);
  history.replaceState(null, '', '#' + vista);
  ({ hoy: renderHoy, nevera: renderNevera, recetas: renderRecetas, perfil: renderPerfil })[vista]();
  scrollTo(0, 0);
}

function renderHoy() {
  const o = meta(), comidas = comidasHoy(), t = sumar(comidas), rest = o.kcal - t.kcal;
  $('#hoy-nombre').textContent = S.perfil?.nombre || 'Ronis';
  $('#hoy-fecha').textContent = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
  contar($('#kcal-rest'), Math.abs(rest));
  $('#kcal-label').textContent = rest >= 0 ? 'kcal restantes' : 'kcal de más';
  const anillo = $('#anillo');
  anillo.style.strokeDashoffset = 100 - Math.min(100, (t.kcal / o.kcal) * 100);
  anillo.classList.toggle('pasado', rest < 0);
  anillo.classList.toggle('cero', t.kcal === 0);
  const extra = kcalEntrenoHoy();
  $('#kcal-resumen').textContent = `${fmt(t.kcal)} de ${fmt(o.kcal)} kcal${extra ? ` · incluye ${fmt(extra)} de entreno` : ''}`;
  $('#entrenos-hoy').innerHTML = S.entrenos.length
    ? `<h3>¿Has entrenado hoy?</h3><div class="chips">${S.entrenos.map((x) => {
      const hecho = hechosHoy().some((h) => h.id === x.id);
      return `<button class="chip" data-entreno-hoy="${x.id}" aria-pressed="${hecho}">${hecho ? '✓' : emoji(x)} ${esc(x.nombre)} <small>+${x.kcal} kcal</small></button>`;
    }).join('')}</div>`
    : '<button class="enlace" data-ir="perfil">+ Añade tus entrenamientos en Perfil</button>';
  const pesoHoy = S.pesos[hoy()], serie = seriePesos();
  $('#peso-hoy').hidden = !S.perfil;
  $('#peso-hoy').innerHTML = `<label class="fila">${ICON.bascula}<div><b>Peso de hoy</b>
      <small>${serie.length ? `Tendencia ${dec(serie.at(-1)[2])} kg` : 'En ayunas, después del baño'}</small></div>
      <input id="peso-input" type="number" inputmode="decimal" step="0.1" min="30" max="300" placeholder="kg" value="${pesoHoy ?? ''}" aria-label="Peso de hoy en kg">
      <button class="chip ${pesoHoy ? 'hecho' : ''}" data-guardar-peso>${pesoHoy ? '✓' : 'Guardar'}</button></label>`;
  $('#macros').innerHTML = [['Proteína', 'proteina', 'p'], ['Carbohidratos', 'carbos', 'c'], ['Grasas', 'grasas', 'g']]
    .map(([n, k, c]) => `<div class="macro ${c}"><b>${n}</b><span>${t[k]} g / ${o[k]} g</span><i><em style="--w:${Math.min(100, (t[k] / o[k]) * 100)}%"></em></i></div>`).join('');
  $('#comidas').hidden = !comidas.length;
  $('#comidas').innerHTML = comidas.map((c, i) => `<button class="fila aparece" style="--i:${i}" data-borrar-comida="${c.id}" aria-label="${esc(c.nombre)}, pulsa para borrarla">
      ${foto(alimento(c.ingredientes[0]?.id))}<div><b>${momento(c.ts)}</b><small>${esc(c.nombre)}</small></div><span>${c.kcal} kcal</span>${ICON.chevron}</button>`).join('');
  if (!$('.mascota.salta, .mascota.piensa')) estadoMascota(rest < 0 ? 'preocupada' : '');
}

function renderNevera() {
  $('#lista-nevera').innerHTML = S.nevera.length
    ? S.nevera.map((a, i) => `<button class="alimento aparece" style="--i:${i};--tono:${tono(a.nombre)}" data-alimento="${a.id}">
        <div class="foto">${a.foto ? `<img src="${a.foto}" alt="">` : `<span>${esc(a.nombre[0] || '?')}</span>`}</div>
        <div class="pie"><b>${esc(a.nombre)}</b><small>${a.estimado ? ICON.caja + 'Estimado' : ICON.codigo + 'Etiqueta'}</small>${ICON.chevron}</div></button>`).join('')
    : vacio('Tu nevera está vacía. Escanea una etiqueta o haz una foto a un producto para empezar.');
}

function renderRecetas() {
  const r = restante();
  $('#recetas-margen').textContent = `Te quedan ${fmt(r.kcal)} kcal y ${r.proteina} g de proteína hoy.`;
  $('#lista-recetas').innerHTML = S.recetas.length
    ? S.recetas.map((x, i) => {
      const tengo = x.ingredientes.filter((g) => g.enNevera);
      return `<article class="receta aparece" style="--i:${i};--tono:${tono(x.nombre)}">
        <div class="receta-img"><span>${esc(x.emoji)}</span></div>
        <h2>${esc(x.nombre)}</h2>
        <p class="sub">${x.kcal} kcal · ${x.proteina} g proteína · ${x.minutos} min</p>
        <div class="tarjeta lista">
          <div class="fila"><span class="ok">${ICON.check}</span>${ICON.nevera}<div><b>En tu nevera</b><small>${esc(tengo.map((g) => `${g.nombre} ${g.gramos} g`).join(', ') || '—')}</small></div></div>
          ${x.faltan.length ? `<div class="fila"><span class="falta"></span>${ICON.carro}<div><b>Te falta: ${esc(x.faltan.join(', '))}</b></div></div>` : ''}
        </div>
        ${x.especias.length ? `<p class="especias">${ICON.hoja}Especias opcionales: ${esc(x.especias.join(', '))}</p>` : ''}
        <details><summary>Ver pasos</summary><ol>${x.pasos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol></details>
        <button class="btn-blanco" data-cocinar="${i}">${ICON.mas}Registrar esta receta</button>
      </article>`;
    }).join('')
    : vacio('Pulsa «Sugerir receta» y Ronis te propone platos con lo que tienes en la nevera y las calorías que te quedan.');
}

function renderPerfil() {
  const f = $('#form-perfil'), p = S.perfil || {};
  for (const k of ['nombre', 'altura', 'peso', 'edad', 'sexo', 'reposo', 'ajuste', 'experiencia']) if (p[k] != null) f[k].value = p[k] || '';
  f.pasos.value = p.pasos ?? '';
  f.fuerza.value = p.fuerza ?? 3;
  if (p.objetivo) f.querySelector(`[value="${p.objetivo}"]`).checked = true;
  f.key.value = localStorage.getItem('ronis-key') || '';
  $('#perfil-nombre').textContent = p.nombre || 'Ronis';
  renderEntrenos();
  renderGrasaFila();
  previewObjetivo(true);
}
const fechaCorta = (f) => new Date(`${f}T12:00`).toLocaleDateString('es', { day: 'numeric', month: 'short' });
function renderGrasaFila() {
  const g = S.perfil?.grasa, ultima = Object.keys(S.medidas).sort().at(-1);
  $('#grasa-valor').textContent = g ? `${dec(g)} %` : '';
  $('#grasa-info').innerHTML = g
    ? `Medido el ${fechaCorta(ultima)} · <button type="button" class="enlace" data-quitar-grasa>Quitar</button>`
    : 'Recomendado: más precisión';
  $('[data-medir-grasa]').textContent = g ? 'Repetir' : 'Medir';
}

// ---------- % de grasa paso a paso ----------
let med;
const pasosGrasa = (sexo) => [
  { t: 'Calcula tu % de grasa', txt: ['Solo necesitas una cinta métrica de costura.', 'Mídete por la mañana, en ayunas y antes de entrenar.', 'De pie y relajado, sin meter tripa. Cinta pegada a la piel, sin apretar.', 'Mide cada sitio 2 veces y apunta la media.'] },
  { t: 'Cuello', campo: 'cuello', y: 148, rx: 22, min: 20, max: 70, txt: ['Rodea el cuello justo por debajo de la nuez.', 'Deja la cinta un poco inclinada hacia abajo por delante.', 'Mira al frente, sin bajar la cabeza.'] },
  { t: 'Cintura', campo: 'cintura', y: 192, rx: 38, min: 40, max: 200, txt: [sexo === 'h' ? 'Rodea la cintura a la altura del ombligo.' : 'Rodea la cintura por la parte más estrecha, normalmente un poco por encima del ombligo.', 'Cinta paralela al suelo.', 'Suelta el aire con normalidad y mide al final.'] },
  ...(sexo === 'm' ? [{ t: 'Cadera', campo: 'cadera', y: 224, rx: 40, min: 50, max: 200, txt: ['Rodea la cadera por la parte más ancha de los glúteos.', 'Pies juntos y cinta paralela al suelo.'] }] : []),
  { t: 'Resultado', fin: true },
];
const resultadoGrasa = () => grasaNavy({ ...med, cuello: num(med.cuello), cintura: num(med.cintura), cadera: num(med.cadera) });
function abrirGrasa() {
  const p = leerPerfil();
  if (!p.altura || !p.peso) return toast('Pon primero tu altura y tu peso');
  med = { paso: 0, sexo: p.sexo, altura: p.altura, peso: p.peso, cuello: '', cintura: '', cadera: '' };
  pintarGrasa();
  $('#dlg-grasa').showModal();
}
function resultadoHtml(g) {
  const MAX = 40, colores = ['#7cc6ff', 'var(--lima)', '#8fe07a', '#f5d76e', 'var(--naranja)'];
  let previo = 0;
  const tramos = RANGOS_GRASA[med.sexo].map(([max, nombre], i) => {
    const fin = Math.min(max, MAX), s = `<span style="width:${((fin - previo) / MAX) * 100}%;background:${colores[i]}" title="${nombre}"></span>`;
    previo = fin;
    return s;
  }).join('');
  const marcas = RANGOS_GRASA[med.sexo].slice(0, -1).map(([max]) => `<small style="left:${(max / MAX) * 100}%">${max}</small>`).join('');
  const grasaKg = (med.peso * g) / 100;
  return `<div class="mascota-guia peq">${mascota()}</div>
    <p class="sub">Tu % de grasa estimado</p>
    <strong class="gran">${dec(g)} %</strong>
    <p class="rango-nombre">${rangoGrasa(med.sexo, g)}</p>
    <div class="escala">${tramos}<b style="--x:calc(${(Math.min(g, MAX) / MAX) * 100}% - 2px)"></b>${marcas}</div>
    <div class="tarjeta proy-cab"><div><b>${dec(med.peso - grasaKg)} kg</b><small>de masa magra</small></div><div><b>${dec(grasaKg)} kg</b><small>de grasa</small></div></div>
    <p class="nota">Margen de error de ±3–4 %. Lo importante es la tendencia: mídete igual cada 2–4 semanas.</p>`;
}
function pintarGrasa() {
  const pasos = pasosGrasa(med.sexo), p = pasos[med.paso], g = p.fin ? resultadoGrasa() : null;
  const cuerpo = p.fin
    ? (g == null
      ? `<div class="mascota-guia peq">${mascota()}</div><h2>Algo no cuadra</h2><p class="sub">Revisa las medidas: la cintura tiene que ser bastante mayor que el cuello.</p>`
      : resultadoHtml(g))
    : `<div class="mascota-guia">${mascota(false, p.y ? cinta(p.y, p.rx) : '')}</div><h2>${p.t}</h2>
      <ol class="instr">${p.txt.map((x) => `<li>${x}</li>`).join('')}</ol>
      ${p.campo ? `<label class="tarjeta fila medida"><b>${p.t}</b><input id="med-input" type="number" inputmode="decimal" step="0.5" min="${p.min}" max="${p.max}" value="${med[p.campo]}" placeholder="0"><em>cm</em></label>` : ''}`;
  const siguiente = p.fin ? 'Guardar en mi perfil' : med.paso === 0 ? 'Empezar' : pasos[med.paso + 1].fin ? 'Ver resultado' : 'Siguiente';
  $('#dlg-grasa').innerHTML = `<span class="asa"></span><button class="icono cerrar-hoja" data-cerrar aria-label="Cerrar">${ICON.cerrar}</button>
    <div class="puntos-paso">${pasos.map((_, i) => `<i class="${i <= med.paso ? 'on' : ''} ${i === med.paso ? 'actual' : ''}"></i>`).join('')}</div>
    <div class="paso">${cuerpo}</div>
    <div class="botones-paso">${med.paso ? '<button class="btn-gris" data-paso="-1">Atrás</button>' : ''}
      ${!p.fin || g != null ? `<button class="btn-blanco" data-paso="1">${siguiente}</button>` : ''}</div>`;
  if (g != null) estadoMascota('salta');
  $('#med-input')?.focus();
}
function moverPaso(dir) {
  const p = pasosGrasa(med.sexo)[med.paso];
  if (dir > 0 && p.fin) return guardarGrasa();
  if (p.campo) {
    const v = num($('#med-input').value);
    if (dir > 0 && (v < p.min || v > p.max)) return toast(`Escribe la medida de ${p.t.toLowerCase()} en cm`);
    med[p.campo] = v || '';
  }
  med.paso += dir;
  pintarGrasa();
}
function guardarGrasa() {
  if (!S.perfil) return toast('Guarda primero tu perfil con «Guardar objetivo»');
  const g = resultadoGrasa();
  S.medidas[hoy()] = { cuello: med.cuello, cintura: med.cintura, cadera: med.sexo === 'm' ? med.cadera : null, grasa: g, peso: med.peso };
  S.perfil.grasa = g;
  if (!guardar()) return;
  $('#dlg-grasa').close();
  renderGrasaFila();
  previewObjetivo(true);
  estadoMascota('salta');
  toast(`% de grasa guardado: ${dec(g)} %`);
}
// Cambio real de grasa y masa magra entre la primera y la última medición.
function composicionHtml() {
  const ms = Object.entries(S.medidas).sort(([a], [b]) => (a < b ? -1 : 1));
  if (!ms.length) return '<p class="nota-int">📏 <button type="button" class="enlace" data-medir-grasa>Mide tu % de grasa</button> para ver cuánta grasa y cuánto músculo cambias de verdad.</p>';
  if (ms.length === 1) return `<p class="nota-int">📏 Primera medición: ${dec(ms[0][1].grasa)} % de grasa. Vuelve a medirte en 2–4 semanas para ver cuánta grasa y cuánta masa magra has cambiado de verdad.</p>`;
  const [f0, a] = ms[0], [f1, b] = ms.at(-1);
  const grasa = (b.peso * b.grasa - a.peso * a.grasa) / 100, magra = b.peso - a.peso - grasa;
  return `<div class="proy-cab"><div><b class="mus">${kg(magra)}</b><small>masa magra real</small></div><div><b class="gra">${kg(grasa)}</b><small>grasa real</small></div></div>
    <p class="nota-int">Del ${fechaCorta(f0)} al ${fechaCorta(f1)} (${dec(a.grasa)} % → ${dec(b.grasa)} %). La masa magra incluye músculo, agua y glucógeno: fíjate en la tendencia de varias mediciones.</p>`;
}
function guardarPeso() {
  const v = r1($('#peso-input').value);
  if (v < 30 || v > 300) return toast('Escribe tu peso en kg, por ejemplo 79,6');
  S.pesos[hoy()] = v;
  S.perfil.peso = Math.round(seriePesos().at(-1)[2] * 10) / 10; // la tendencia, no el pico del día
  if (!guardar()) return;
  renderHoy();
  estadoMascota('salta');
  toast(`⚖️ ${dec(v)} kg guardado`);
}
const kgSem = (v) => `${v > 0.005 ? '+' : v < -0.005 ? '−' : ''}${dec(Math.abs(v), 2)} kg`;
function renderProgresoReal(p, animar) {
  const serie = seriePesos();
  if (serie.length < 2) {
    $('#progreso-real').innerHTML = `<p class="vacio">Pésate 2–3 veces por semana desde «Hoy», en ayunas y después del baño. Con 2 semanas de datos ajusto tus calorías a tu gasto real.</p>${composicionHtml()}`;
    return;
  }
  const x0 = serie[0][0], dias = Math.max(1, diasEntre(x0, serie.at(-1)[0]));
  const finPrevisto = serie[0][2] + (ajusteDiario(p) / 7700) * dias;
  const ys = [...serie.flatMap(([, kg, t]) => [kg, t]), finPrevisto], min = Math.min(...ys) - 0.3, max = Math.max(...ys) + 0.3;
  const X = (f) => 8 + (diasEntre(x0, f) / dias) * 304, Y = (v) => 8 + ((max - v) / (max - min)) * 104;
  const c = calibrar(p, serie.map(([f, kg]) => [f, kg]), kcalPorDia(), entrenoPorDia(), hoy());
  let html = `<svg class="grafica ${animar ? 'animar' : ''}" viewBox="0 0 320 120" role="img" aria-label="Evolución de tu peso">
      <line class="prevista" x1="${X(x0)}" y1="${Y(serie[0][2])}" x2="${X(serie.at(-1)[0])}" y2="${Y(finPrevisto)}"/>
      ${serie.map(([f, kg]) => `<circle cx="${X(f)}" cy="${Y(kg)}" r="2.5"/>`).join('')}
      <polyline class="linea" points="${serie.map(([f, , t]) => `${X(f)},${Y(t)}`).join(' ')}"/></svg>
    <div class="leyenda"><span><i style="background:var(--lima)"></i>Tendencia</span><span><i style="background:#8a8a90"></i>Pesajes</span><span><i style="background:#707078"></i>Previsto</span></div>`;
  if (c.motivo) html += `<p class="nota-int">🔧 Autoajuste: ${c.motivo}</p>`;
  else {
    const dif = c.correccion - (p.correccion || 0);
    html += `<div class="proy-cab"><div><b>${kgSem(c.kgSemana)}</b><small>ritmo real / semana</small></div><div><b>${kgSem(c.previstoSemana)}</b><small>previsto / semana</small></div></div>
      <p class="nota-int">Tu gasto real es de unas <b>${fmt(c.gastoReal)} kcal/día</b> (la app calculaba ${fmt(c.gastoApp)}), según ${c.pesajes} pesajes y ${c.dias} días de comidas registradas.</p>
      ${Math.abs(dif) >= 50
        ? `<button type="button" class="btn-blanco" data-calibrar="${c.correccion}">Ajustar mis calorías (${dif > 0 ? '+' : '−'}${Math.abs(dif)} kcal/día)</button>`
        : '<p class="nota-int ok-txt">✓ Tus calorías ya cuadran con tu gasto real.</p>'}`;
  }
  if (p.correccion) html += `<p class="nota-int">Corrección aplicada: ${p.correccion > 0 ? '+' : '−'}${Math.abs(p.correccion)} kcal/día · <button type="button" class="enlace" data-calibrar="0">Quitar</button></p>`;
  $('#progreso-real').innerHTML = html + composicionHtml();
}
function renderEntrenos() {
  $('#lista-entrenos').innerHTML = S.entrenos.map((x, i) => `<div class="fila aparece" style="--i:${i}"><span class="emoji">${emoji(x)}</span>
      <div><b>${esc(x.nombre)}</b><small>${x.minutos} min</small></div><span>${x.kcal} kcal</span>
      <button type="button" class="icono" data-borrar-entreno="${x.id}" aria-label="Borrar ${esc(x.nombre)}">${ICON.cerrar}</button></div>`).join('')
    + `<button type="button" class="fila anadir" data-nuevo-entreno>${ICON.mas}<div>Añadir entrenamiento</div></button>`;
}
function leerPerfil() {
  const f = $('#form-perfil');
  return {
    nombre: f.nombre.value.trim(), altura: num(f.altura.value), peso: num(f.peso.value), edad: num(f.edad.value),
    sexo: f.sexo.value, reposo: num(f.reposo.value), pasos: num(f.pasos.value), objetivo: f.objetivo.value,
    ajuste: num(f.ajuste.value), experiencia: f.experiencia.value, fuerza: num(f.fuerza.value),
    correccion: S.perfil?.correccion || 0, grasa: S.perfil?.grasa || 0,
  };
}
const kg = (v) => {
  const a = Math.abs(v), signo = v > 0.0005 ? '+' : v < -0.0005 ? '−' : '';
  return signo + (a < 1 ? `${Math.round(a * 1000)} g` : `${a.toFixed(1).replace('.', ',')} kg`);
};
function renderProyeccion(p) {
  const filas = proyeccion(p, 6);
  const max = Math.max(0.01, ...filas.flatMap((f) => [Math.abs(f.musculo), Math.abs(f.grasa)]));
  // Lo que cambia el gimnasio: compara con 0 días (o con 3 si ahora no vas).
  const otro = p.fuerza > 0 ? 0 : 3, alt = proyeccion({ ...p, fuerza: otro }, 1)[0];
  const efecto = p.fuerza >= 3 ? `Con ${p.fuerza} días de gimnasio a la semana proteges tu músculo al máximo.`
    : p.fuerza > 0 ? `Con ${p.fuerza} día${p.fuerza > 1 ? 's' : ''} de gimnasio proteges parte de tu músculo; con 3 lo protegerías al máximo.`
      : '⚠️ Sin entreno de fuerza pierdes más músculo y no ganas nada.';
  const compara = `${otro ? 'Yendo 3 días' : 'Sin gimnasio'} serían <span class="mus">${kg(alt.musculo)} de músculo</span> y <span class="gra">${kg(alt.grasa)} de grasa</span> al mes.`;
  $('#proyeccion').innerHTML = `<div class="proy-cab"><div><b>${kg(filas[0].musculo)}</b><small>músculo al mes</small></div><div><b>${kg(filas[0].grasa)}</b><small>grasa al mes</small></div></div>
    <p class="nota-int">${efecto} ${compara}</p>`
    + filas.map((f) => `<div class="proy-fila"><span>Mes ${f.mes}</span>
        <div class="barras"><i class="m" style="--w:${(Math.abs(f.musculo) / max) * 100}%"></i><i class="g" style="--w:${(Math.abs(f.grasa) / max) * 100}%"></i></div>
        <b>${f.peso.toFixed(1).replace('.', ',')} kg</b>
        <small><span class="mus">${kg(f.musculo)} músculo</span> · <span class="gra">${kg(f.grasa)} grasa</span>${p.grasa
          ? ` · ${dec((((p.peso * p.grasa) / 100 + f.grasa) / f.peso) * 100)} %` : ''}</small></div>`).join('');
}
function previewObjetivo(animar = false) {
  const p = leerPerfil();
  const f = $('#form-perfil'), ok = p.altura && p.peso && p.edad;
  f.reposo.placeholder = ok ? `auto: ${fmt(bmr(p))}` : 'auto';
  $('#ajuste-fila').hidden = p.objetivo === 'mantener';
  $('#ajuste-label').textContent = p.objetivo === 'superavit' ? 'Superávit diario' : 'Déficit diario';
  if (!ok) {
    $('#obj-kcal').textContent = '–'; $('#obj-macros').textContent = 'Rellena altura, peso y edad';
    $('#obj-entrenos').textContent = $('#obj-nota').textContent = $('#proyeccion').innerHTML = '';
    return;
  }
  const o = objetivos(p), rec = recomendado(p.objetivo, gastoBase(p), p.peso), aj = Math.abs(ajusteDiario(p));
  f.ajuste.placeholder = `recom. ${rec}`;
  Object.assign($('#ajuste-rango'), { max: p.objetivo === 'superavit' ? 800 : 1200, value: aj });
  const avisos = [];
  if (p.objetivo === 'deficit' && aj > p.peso * 11) avisos.push('⚠️ Déficit agresivo: perderás más músculo.');
  if (o.kcal < bmr(p)) avisos.push('⚠️ Comerías menos que tu metabolismo basal.');
  if (p.objetivo === 'superavit' && aj > 500) avisos.push('⚠️ Superávit alto: ganarás más grasa que músculo.');
  const base = {
    deficit: `Comes ${aj} kcal menos de lo que gastas cada día.`,
    mantener: 'Comes lo mismo que gastas: recomposición, ganas algo de músculo y pierdes algo de grasa entrenando fuerza.',
    superavit: `Comes ${aj} kcal más de lo que gastas cada día.`,
  }[p.objetivo];
  const consejo = p.objetivo === 'mantener' ? '' : aj === rec ? ' Es lo recomendado para priorizar el músculo.' : ` Para priorizar el músculo se recomiendan ${rec} kcal.`;
  $('#obj-nota').textContent = [base + consejo, ...avisos].join(' ');
  $('#obj-nota').classList.toggle('aviso', avisos.length > 0);
  renderProyeccion(p);
  renderProgresoReal(p, animar);
  contar($('#obj-kcal'), o.kcal);
  $('#obj-macros').textContent = `Proteína ${o.proteina} g · Carbohidratos ${o.carbos} g · Grasas ${o.grasas} g`;
  $('#obj-entrenos').textContent = S.entrenos.map((x) => `Días de ${x.nombre.toLowerCase()}: ${fmt(objetivos(p, x.kcal).kcal)} kcal`).join(' · ');
}

// ---------- Entrenamientos ----------
let ent;
const pesoActual = () => leerPerfil().peso || S.perfil?.peso || 0;
const kcalEnt = () => kcalEntreno(ENTRENOS[ent.tipo].met, pesoActual(), num(ent.minutos));
function abrirEntreno() {
  if (!pesoActual()) return toast('Pon primero tu peso para calcular las calorías');
  ent = { tipo: 'boxeo', nombre: 'Boxeo', minutos: 60, manual: false };
  pintarEntreno();
  $('#dlg-entreno').showModal();
}
function pintarEntreno() {
  $('#dlg-entreno').innerHTML = `<span class="asa"></span><button class="icono cerrar-hoja" data-cerrar aria-label="Cerrar">${ICON.cerrar}</button>
    <h2>Nuevo entrenamiento</h2>
    <div class="tipos">${Object.entries(ENTRENOS).map(([k, t]) => `<button class="chip" data-tipo="${k}" aria-pressed="${ent.tipo === k}">${t.emoji} ${t.nombre}</button>`).join('')}</div>
    <form id="form-entreno">
      <div class="tarjeta lista campos">
        <label class="fila"><b>Nombre</b><input name="nombre" value="${esc(ent.nombre)}" maxlength="30" required></label>
        <label class="fila"><b>Duración</b><input name="minutos" type="number" inputmode="numeric" min="5" max="600" value="${ent.minutos}" required><em>min</em></label>
        <label class="fila"><b>Calorías aprox.</b><input name="kcal" type="number" inputmode="numeric" min="0" max="5000" value="${kcalEnt()}" required><em>kcal</em></label>
      </div>
      <p class="nota">Calculado con tu peso y la intensidad típica de cada deporte. Si tu reloj te da otro número, cámbialo.</p>
      <button class="btn-blanco">Guardar entrenamiento</button>
    </form>`;
}

// ---------- Registrar comida ----------
let reg;
function nombreAuto() {
  const n = reg.ingredientes.map((g) => alimento(g.id)?.nombre).filter(Boolean).map((x, i) => (i ? x.toLowerCase() : x));
  return n.length < 3 ? n.join(' con ') || 'Mi comida' : `${n.slice(0, -1).join(', ')} y ${n.at(-1)}`;
}
function abrirRegistro(base = {}) {
  if (!S.nevera.length) { toast('Primero añade alimentos a tu nevera'); return ir('nevera'); }
  reg = { nombre: '', ingredientes: [], prep: 'plancha', aceite: PREPARACION.plancha, fav: false, ...structuredClone(base) };
  pintarRegistro();
  $('#dlg-registro').showModal();
}
function pintarRegistro() {
  const d = $('#dlg-registro');
  d.innerHTML = `<span class="asa"></span><button class="icono cerrar-hoja" data-cerrar aria-label="Cerrar">${ICON.cerrar}</button>
    <h2>Registrar comida</h2>
    ${S.favoritas.length ? `<div class="chips">${S.favoritas.map((f) => `<button class="chip" data-fav="${f.id}">${ICON.marcador}${esc(f.nombre)}</button>`).join('')}</div>` : ''}
    <div class="cab-reg">${foto(alimento(reg.ingredientes[0]?.id))}<input id="reg-nombre" maxlength="60" placeholder="${esc(nombreAuto())}" value="${esc(reg.nombre)}" aria-label="Nombre de la comida"></div>
    <div class="tarjeta lista">
      ${reg.ingredientes.map((g, i) => {
        const a = alimento(g.id);
        return a ? `<div class="fila">${foto(a, 'peq')}<div><b>${esc(a.nombre)}</b></div>
          <input class="gramos" type="number" inputmode="decimal" min="0" data-i="${i}" value="${g.gramos}" aria-label="Gramos de ${esc(a.nombre)}"><span>g</span>
          <button class="icono" data-quitar="${i}" aria-label="Quitar ${esc(a.nombre)}">${ICON.cerrar}</button></div>` : '';
      }).join('')}
      <label class="fila anadir">${ICON.mas}<select id="reg-anadir" aria-label="Añadir ingrediente"><option value="">Añadir ingrediente</option>
        ${S.nevera.map((a) => `<option value="${a.id}">${esc(a.nombre)}</option>`).join('')}</select></label>
    </div>
    <h3>Preparación</h3>
    <div class="chips">${Object.entries(PREP_TXT).map(([k, [t, ic]]) => `<button class="chip" data-prep="${k}" aria-pressed="${reg.prep === k}">${ICON[ic]}${t}</button>`).join('')}</div>
    <div class="tarjeta lista">
      <label class="fila">${ICON.gota}<div><b>Aceite añadido</b></div><input id="reg-aceite" type="number" inputmode="decimal" min="0" value="${reg.aceite}"><span>g</span></label>
      <label class="fila switch">${ICON.marcador}<div><b>Guardar combinación</b></div><input id="reg-fav" type="checkbox" ${reg.fav ? 'checked' : ''}></label>
    </div>
    <div class="tarjeta totales" id="reg-totales"></div>
    <button class="btn-blanco" data-accion="confirmar-registro">Registrar</button>`;
  totalesRegistro();
}
const itemsRegistro = () => reg.ingredientes.map((g) => ({ food: alimento(g.id), gramos: num(g.gramos) })).filter((x) => x.food && x.gramos > 0);
function totalesRegistro() {
  const t = nutrientes(itemsRegistro(), num(reg.aceite));
  const el = $('#reg-totales');
  el.innerHTML = [[t.kcal, 'kcal'], [`${t.proteina} g`, 'proteína'], [`${t.carbos} g`, 'carbohidratos'], [`${t.grasas} g`, 'grasas']]
    .map(([v, n]) => `<span><b>${v}</b><small>${n}</small></span>`).join('');
  el.classList.remove('bump'); el.offsetWidth; el.classList.add('bump');
  $('#reg-nombre').placeholder = nombreAuto();
}
function confirmarRegistro() {
  const items = itemsRegistro();
  if (!items.length) return toast('Añade al menos un ingrediente con gramos');
  const aceite = num(reg.aceite), t = nutrientes(items, aceite), nombre = reg.nombre.trim() || nombreAuto();
  (S.dias[hoy()] ??= []).push({
    id: uid(), ts: Date.now(), nombre, preparacion: reg.prep, aceite, ...t,
    ingredientes: items.map((x) => ({ id: x.food.id, nombre: x.food.nombre, gramos: x.gramos })),
  });
  if (reg.fav) {
    S.favoritas = S.favoritas.filter((f) => f.nombre !== nombre);
    S.favoritas.push({ id: uid(), nombre, ingredientes: reg.ingredientes, prep: reg.prep, aceite });
  }
  if (!guardar()) return;
  $('#dlg-registro').close();
  ir('hoy');
  estadoMascota('salta');
  toast(`+${t.kcal} kcal · ${nombre}`);
}

// ---------- Alimentos de la nevera ----------
let editando;
function abrirAlimento(a) {
  editando = a;
  const existe = S.nevera.includes(a);
  $('#dlg-alimento').innerHTML = `<span class="asa"></span><button class="icono cerrar-hoja" data-cerrar aria-label="Cerrar">${ICON.cerrar}</button>
    <form id="form-alimento">
      ${a.foto ? `<img class="foto-grande" src="${a.foto}" alt="">` : ''}
      <input class="titulo-input" name="nombre" maxlength="40" value="${esc(a.nombre)}" placeholder="Nombre del alimento" required aria-label="Nombre">
      <p class="etiqueta-tipo ${a.estimado ? 'estimado' : ''}">${a.estimado ? ICON.caja + 'Valores estimados por la IA: revísalos' : a.foto ? ICON.codigo + 'Leído de la etiqueta' : 'Introduce los valores de la etiqueta'}</p>
      <div class="tarjeta lista campos">
        ${[['kcal', 'Calorías', 'kcal'], ['proteina', 'Proteína', 'g'], ['carbos', 'Carbohidratos', 'g'], ['grasas', 'Grasas', 'g']].map(([k, t, u]) =>
          `<label class="fila"><b>${t}</b><input name="${k}" type="number" step="0.1" min="0" inputmode="decimal" value="${a[k] ?? ''}" required><em>${u}</em></label>`).join('')}
      </div>
      <p class="nota">Valores por cada 100 g.</p>
      <button class="btn-blanco">${existe ? 'Guardar cambios' : 'Guardar en la nevera'}</button>
      ${existe ? '<button type="button" class="btn-peligro" data-borrar-alimento>Borrar de la nevera</button>' : ''}
    </form>`;
  $('#dlg-alimento').showModal();
}

let modo = 'auto';
async function escanear(file) {
  try {
    cargando(true, FRASES[modo === 'producto' ? 'producto' : 'etiqueta']);
    const [grande, mini] = await Promise.all([reducir(file, 1280, 0.85), reducir(file, 360, 0.72)]);
    const r = await analizarFoto(grande.split(',')[1], modo);
    cargando(false);
    abrirAlimento({ nombre: String(r.nombre).slice(0, 40), kcal: r1(r.kcal), proteina: r1(r.proteina), carbos: r1(r.carbos), grasas: r1(r.grasas), estimado: !!r.estimado, foto: mini });
  } catch (e) {
    cargando(false);
    toast(mensajeError(e));
  }
}

async function sugerir() {
  if (!S.nevera.length) return toast('Añade alimentos a la nevera primero');
  try {
    cargando(true, FRASES.receta);
    const { recetas } = await sugerirRecetas(S.nevera, restante());
    S.recetas = recetas.map((x) => ({
      nombre: String(x.nombre), emoji: String(x.emoji).slice(0, 8), minutos: Math.round(num(x.minutos)),
      kcal: Math.round(num(x.kcal)), proteina: Math.round(num(x.proteina)), carbos: Math.round(num(x.carbos)), grasas: Math.round(num(x.grasas)),
      ingredientes: x.ingredientes.map((g) => ({ nombre: String(g.nombre), gramos: Math.round(num(g.gramos)), id: g.id, enNevera: !!alimento(g.id) })),
      faltan: x.faltan.map(String), especias: x.especias.map(String), pasos: x.pasos.map(String),
    }));
    guardar();
    cargando(false);
    renderRecetas();
    estadoMascota('salta');
  } catch (e) {
    cargando(false);
    toast(mensajeError(e));
  }
}

// ---------- Eventos ----------
document.addEventListener('click', (e) => {
  if (e.target.matches('dialog')) { // clic en el fondo oscuro, fuera de la hoja
    const r = e.target.getBoundingClientRect();
    if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) e.target.close();
    return;
  }
  const t = e.target.closest('button') || e.target.closest('[data-mascota]');
  if (!t) return;
  const d = t.dataset;
  if (d.ir) ir(d.ir);
  else if (d.accion === 'registrar') abrirRegistro();
  else if (d.accion === 'confirmar-registro') confirmarRegistro();
  else if (d.accion === 'manual') abrirAlimento({ nombre: '' });
  else if (d.escanear) { modo = d.escanear; $('#archivo').click(); }
  else if (d.alimento) abrirAlimento(alimento(d.alimento));
  else if (d.sugerir !== undefined) sugerir();
  else if (d.cerrar !== undefined) t.closest('dialog').close();
  else if (d.cocinar) {
    const x = S.recetas[+d.cocinar];
    abrirRegistro({ nombre: x.nombre, aceite: 0, prep: 'plancha', ingredientes: x.ingredientes.filter((g) => alimento(g.id)).map((g) => ({ id: g.id, gramos: g.gramos })) });
  } else if (d.borrarComida) {
    const c = comidasHoy().find((x) => x.id === d.borrarComida);
    if (c && confirm(`¿Borrar «${c.nombre}» de hoy?`)) { S.dias[hoy()] = comidasHoy().filter((x) => x !== c); guardar(); renderHoy(); }
  } else if (d.borrarAlimento !== undefined) {
    if (confirm(`¿Borrar «${editando.nombre}» de la nevera?`)) {
      S.nevera = S.nevera.filter((a) => a !== editando); guardar(); $('#dlg-alimento').close(); renderNevera();
    }
  } else if (d.quitar) { reg.ingredientes.splice(+d.quitar, 1); pintarRegistro(); }
  else if (d.prep) { reg.prep = d.prep; reg.aceite = PREPARACION[d.prep]; pintarRegistro(); }
  else if (d.fav) {
    const f = S.favoritas.find((x) => x.id === d.fav);
    Object.assign(reg, structuredClone({ nombre: f.nombre, ingredientes: f.ingredientes, prep: f.prep, aceite: f.aceite }));
    pintarRegistro();
  } else if (d.entrenoHoy) {
    const x = S.entrenos.find((e) => e.id === d.entrenoHoy), lista = hechosHoy(), ya = lista.find((h) => h.id === x.id);
    S.hechos[hoy()] = ya ? lista.filter((h) => h !== ya) : [...lista, { id: x.id, nombre: x.nombre, kcal: x.kcal }];
    if (!guardar()) return;
    renderHoy();
    if (!ya) { estadoMascota('salta'); toast(`${emoji(x)} ${x.nombre}: +${x.kcal} kcal para comer hoy`); }
  } else if (d.guardarPeso !== undefined) guardarPeso();
  else if (d.medirGrasa !== undefined) abrirGrasa();
  else if (d.paso) moverPaso(+d.paso);
  else if (d.quitarGrasa !== undefined) {
    S.perfil.grasa = 0;
    if (!guardar()) return;
    renderGrasaFila();
    previewObjetivo();
    toast('% de grasa quitado del cálculo');
  }
  else if (d.calibrar !== undefined) {
    S.perfil.correccion = +d.calibrar;
    if (!guardar()) return;
    previewObjetivo(true);
    estadoMascota('salta');
    toast(+d.calibrar ? 'Calorías ajustadas a tu gasto real ✓' : 'Corrección quitada');
  } else if (d.nuevoEntreno !== undefined) abrirEntreno();
  else if (d.tipo) {
    Object.assign(ent, { tipo: d.tipo, nombre: d.tipo === 'otro' ? '' : ENTRENOS[d.tipo].nombre, minutos: $('#form-entreno').minutos.value, manual: false });
    pintarEntreno();
  } else if (d.borrarEntreno) {
    const x = S.entrenos.find((e) => e.id === d.borrarEntreno);
    if (confirm(`¿Borrar «${x.nombre}» de tus entrenamientos?`)) { S.entrenos = S.entrenos.filter((e) => e !== x); guardar(); renderEntrenos(); previewObjetivo(); }
  } else if (d.mascota !== undefined) {
    estadoMascota('salta');
    toast(FRASES.mascota[Math.floor(Math.random() * FRASES.mascota.length)]);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'peso-input') { e.preventDefault(); guardarPeso(); }
  if (e.key === 'Enter' && e.target.id === 'med-input') { e.preventDefault(); moverPaso(1); }
});

$('#dlg-registro').addEventListener('input', (e) => {
  const t = e.target;
  if (t.matches('.gramos')) reg.ingredientes[+t.dataset.i].gramos = t.value;
  else if (t.id === 'reg-aceite') reg.aceite = t.value;
  else if (t.id === 'reg-nombre') return (reg.nombre = t.value);
  else if (t.id === 'reg-fav') return (reg.fav = t.checked);
  totalesRegistro();
});
$('#dlg-registro').addEventListener('change', (e) => {
  if (e.target.id !== 'reg-anadir' || !e.target.value) return;
  reg.ingredientes.push({ id: e.target.value, gramos: 100 });
  pintarRegistro();
  $$('.gramos').at(-1)?.select();
});

$('#dlg-alimento').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target, datos = { nombre: f.nombre.value.trim() };
  for (const k of ['kcal', 'proteina', 'carbos', 'grasas']) datos[k] = r1(f[k].value);
  if (!S.nevera.includes(editando)) S.nevera.unshift(Object.assign(editando, { id: uid() }));
  Object.assign(editando, datos);
  if (!guardar()) return;
  $('#dlg-alimento').close();
  ir('nevera');
  toast(`${datos.nombre} guardado en la nevera`);
});

$('#dlg-entreno').addEventListener('input', (e) => {
  const f = $('#form-entreno'), t = e.target;
  if (t.name === 'kcal') ent.manual = true;
  ent.nombre = f.nombre.value; ent.minutos = f.minutos.value;
  if (t.name === 'minutos' && !ent.manual) f.kcal.value = kcalEnt();
});
$('#dlg-entreno').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  S.entrenos.push({ id: uid(), tipo: ent.tipo, nombre: f.nombre.value.trim(), minutos: Math.round(num(f.minutos.value)), kcal: Math.round(num(f.kcal.value)) });
  if (!guardar()) return;
  $('#dlg-entreno').close();
  renderEntrenos();
  previewObjetivo();
  toast('Entrenamiento guardado. Márcalo en «Hoy» cuando lo hagas 💪');
});

$('#archivo').addEventListener('change', (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (file) escanear(file);
});

$('#form-perfil').addEventListener('input', (e) => {
  const f = e.currentTarget;
  if (e.target.id === 'ajuste-rango') f.ajuste.value = e.target.value;
  if (e.target.name === 'objetivo') f.ajuste.value = ''; // al cambiar de objetivo se vuelve a lo recomendado
  previewObjetivo();
});
$('#form-perfil').addEventListener('submit', (e) => {
  e.preventDefault();
  S.perfil = leerPerfil();
  const key = e.target.key.value.trim();
  key ? localStorage.setItem('ronis-key', key) : localStorage.removeItem('ronis-key');
  if (!guardar()) return;
  toast('Objetivo guardado');
  ir('hoy');
  estadoMascota('salta');
});

// Los ojos de Ronis siguen el dedo o el ratón.
addEventListener('pointermove', (e) => {
  for (const m of $$('.mirada')) {
    const r = m.ownerSVGElement.getBoundingClientRect();
    if (!r.width) continue;
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.4), d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, d / 260) * 7;
    m.style.transform = `translate(${(dx / d) * k}px, ${(dy / d) * k}px)`;
  }
}, { passive: true });

// ---------- Inicio ----------
for (const el of $$('[data-icon]')) el.insertAdjacentHTML('afterbegin', ICON[el.dataset.icon]);
for (const el of $$('[data-mascota]')) el.insertAdjacentHTML('afterbegin', mascota(el.dataset.mascota === 'cabeza'));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
const inicial = location.hash.slice(1);
if (!S.perfil) { ir('perfil'); setTimeout(() => toast('¡Hola! Soy Ronis 👋 Cuéntame un poco de ti'), 500); }
else if (S.perfil.pasos == null) { ir('perfil'); setTimeout(() => toast('Añade tu media de pasos diarios para ajustar tus calorías'), 500); }
else ir(['hoy', 'nevera', 'recetas', 'perfil'].includes(inicial) ? inicial : 'hoy');

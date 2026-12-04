import {
  bmr, objetivos, nutrientes, sumar, kcalEntreno, gastoBase, recomendado, ajusteDiario, proyeccion,
  tendencia, calibrar, diasEntre, grasaNavy, rangoGrasa, RANGOS_GRASA, PREPARACION, ENTRENOS,
  historial, resumenSemana, balanceBueno, codificarAlimentos, decodificarAlimentos,
} from './calc.js';
import { analizarFoto, sugerirRecetas, recomendarCompra, mensajeError, proveedor } from './ai.js';
import { nubeConfigurada, usuario, entrar, crearCuenta, salir, bajar, subir, mensajeNube } from './nube.js';
import { mascota, cinta } from './mascota.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const hoy = () => new Date().toLocaleDateString('sv'); // YYYY-MM-DD local
const uid = () => crypto.randomUUID();
const fmt = (n) => new Intl.NumberFormat('es', { useGrouping: 'always' }).format(n);
// Acepta coma decimal: el teclado de iOS en español escribe "79,6".
const num = (v) => { const n = +String(v ?? '').trim().replace(',', '.'); return Math.max(0, Number.isFinite(n) ? n : 0); };
// Barra superior de las hojas al estilo iOS: «Cancelar» a la izquierda y el título centrado.
const cabHoja = (titulo) => `<span class="asa"></span><header class="nav-hoja"><button type="button" class="nav-btn" data-cerrar>Cancelar</button><h2>${titulo}</h2><span></span></header>`;
const ico = (color, svg) => `<span class="ico" style="--c:${color}">${svg}</span>`;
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
  compartir: P('<path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>'),
  grafica: P('<path d="M3 20h18M6 16v-4M11 16V6M16 16v-7M21 16v-2"/>'),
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
  insultos: ['melón', 'merluzo', 'cenutrio', 'zoquete', 'mendrugo', 'berzotas', 'papanatas', 'pazguato', 'zopenco', 'tontolaba',
    'botarate', 'mamarracho', 'cabeza de chorlito', 'cara de acelga', 'pedazo de atún', 'lechuguino', 'zampabollos', 'gañán'],
};
const alAzar = (lista) => lista[Math.floor(Math.random() * lista.length)];

// El Ronis de «Hoy» se enfada al tocarlo; con 3 toques rápidos explota y a los 5 s vuelve.
let toquesRonis = [], ronisExplotado = false;
function tocarRonis(boton) {
  if (ronisExplotado) return;
  const ahora = Date.now();
  toquesRonis = [...toquesRonis.filter((t) => ahora - t < 1200), ahora];
  if (toquesRonis.length >= 3) return explotarRonis(boton);
  estadoMascota('salta');
  toast(`No me toques, ${alAzar(FRASES.insultos)} 😾`);
}
function explotarRonis(boton) {
  ronisExplotado = true;
  toquesRonis = [];
  const colores = ['#fff', '#26262a', '#e8141b', '#9b8b5f'];
  boton.insertAdjacentHTML('beforeend', `<span class="boom" aria-hidden="true">💥</span>${Array.from({ length: 16 },
    (_, i) => `<i class="trozo" aria-hidden="true" style="--a:${i * 22.5}deg;--d:${50 + Math.random() * 45}px;--c:${colores[i % 4]}"></i>`).join('')}`);
  boton.classList.add('explota');
  toast('💥 ¡BOOM!');
  setTimeout(() => {
    boton.querySelectorAll('.boom, .trozo').forEach((e) => e.remove());
    boton.classList.replace('explota', 'reaparece');
    ronisExplotado = false;
    setTimeout(() => boton.classList.remove('reaparece'), 700);
  }, 5000);
}

// ---------- Estado ----------
// shortcut: todo va en localStorage (~5 MB) con fotos en miniatura; pasar a IndexedDB si la nevera supera ~100 alimentos.
const VACIO = () => ({ perfil: null, nevera: [], dias: {}, favoritas: [], recetas: [], entrenos: [], hechos: {}, pesos: {}, medidas: {}, compra: [], sugeridos: [] });
const S = Object.assign(VACIO(), JSON.parse(localStorage.getItem('ronis') || '{}'));
function guardar() {
  try {
    localStorage.setItem('ronis', JSON.stringify(S));
    localStorage.setItem('ronis-actualizado', new Date().toISOString());
  } catch { toast('No queda espacio para guardar. Borra algún alimento de la nevera.'); return false; }
  programarSubida();
  return true;
}

// ---------- Cuenta en la nube ----------
let cuenta = null, estadoNube = '', subidaT;
function programarSubida() {
  if (!cuenta) return;
  clearTimeout(subidaT);
  estadoNube = 'Guardando…';
  renderCuenta();
  subidaT = setTimeout(subirAhora, 1500); // agrupa varios cambios seguidos en una sola subida
}
async function subirAhora() {
  try {
    await subir(S, localStorage.getItem('ronis-actualizado') || new Date().toISOString());
    estadoNube = `Guardado en la nube a las ${new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}`;
  } catch {
    estadoNube = navigator.onLine ? 'No se pudo guardar en la nube' : 'Sin conexión: se subirá al volver internet';
  }
  renderCuenta();
}
addEventListener('online', () => { if (cuenta) subirAhora(); });
// ---------- Copia de seguridad ----------
function exportarDatos() {
  const nombre = `ronis-${hoy()}.json`;
  const archivo = new File([JSON.stringify({ app: 'ronis', version: 1, fecha: new Date().toISOString(), datos: S })], nombre, { type: 'application/json' });
  if (navigator.canShare?.({ files: [archivo] })) return navigator.share({ files: [archivo], title: 'Copia de Ronis' }).catch(() => {});
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(archivo), download: nombre });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('Copia descargada 💾');
}
async function importarDatos(archivo) {
  let copia;
  try { copia = JSON.parse(await archivo.text()); } catch { copia = null; }
  if (copia?.app !== 'ronis' || typeof copia.datos !== 'object' || !copia.datos) return toast('Ese archivo no es una copia de Ronis');
  // Viene de fuera: solo se aceptan las partes conocidas y con el tipo esperado.
  const limpio = Object.fromEntries(Object.entries(VACIO()).map(([k, v]) => {
    const x = copia.datos[k];
    return [k, x != null && typeof x === 'object' && Array.isArray(x) === Array.isArray(v) ? x : v];
  }));
  const cuando = new Date(copia.fecha).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
  if (!confirm(`¿Sustituir los datos de este dispositivo por la copia del ${cuando}? Lo que tienes ahora se perderá.`)) return;
  reemplazarEstado(limpio, new Date().toISOString());
  programarSubida();
  toast('Copia importada ✓');
}

function reemplazarEstado(nuevo, fecha) {
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, VACIO(), nuevo);
  localStorage.setItem('ronis', JSON.stringify(S));
  localStorage.setItem('ronis-actualizado', fecha);
  ir($('.vista.activa')?.id || 'hoy');
}
// Gana la copia más reciente. Al entrar en un dispositivo que ya tiene datos, pregunta cuál conservar.
// shortcut: sin fusión por campos; si se edita en dos dispositivos sin conexión, gana el último que sube.
async function sincronizar(alEntrar) {
  const remoto = await bajar();
  if (!remoto) return subirAhora();
  const tR = Date.parse(remoto.actualizado), tL = Date.parse(localStorage.getItem('ronis-actualizado')) || 0;
  if (tR === tL) { estadoNube = 'Sincronizado'; return renderCuenta(); }
  const hayLocal = Boolean(S.perfil) || S.nevera.length > 0;
  if (alEntrar && hayLocal) {
    const cuando = new Date(tR).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    if (!confirm(`Tu cuenta ya tiene datos (guardados el ${cuando}).\n\nAceptar: usar los datos de tu cuenta.\nCancelar: sustituirlos por los de este dispositivo.`)) return subirAhora();
  } else if (tL > tR) return subirAhora();
  reemplazarEstado(remoto.estado, remoto.actualizado);
  estadoNube = 'Datos descargados de tu cuenta';
  renderCuenta();
}
async function iniciarNube() {
  if (!nubeConfigurada()) return;
  try {
    cuenta = await usuario();
    renderCuenta();
    if (cuenta) await sincronizar(false);
  } catch (e) {
    estadoNube = mensajeNube(e);
    renderCuenta();
  }
}
const alimento = (id) => S.nevera.find((a) => a.id === id);
const ud = (a) => (a?.unidad === 'ml' ? 'ml' : 'g'); // líquidos: valores por 100 ml y cantidades en ml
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
// El aviso es un «popover»: así queda por encima de las hojas abiertas (si no, se veía debajo).
function toast(txt) {
  const el = $('#toast');
  el.textContent = txt;
  if (el.showPopover) {
    try { el.hidePopover(); } catch { /* ya estaba oculto */ }
    el.showPopover();
  }
  requestAnimationFrame(() => el.classList.add('ver'));
  clearTimeout(toastT);
  toastT = setTimeout(() => {
    el.classList.remove('ver');
    toastT = setTimeout(() => { try { el.hidePopover?.(); } catch { /* ya estaba oculto */ } }, 400);
  }, 2600);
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
const foto = (a, clase = '') => (a?.foto ? `<img class="mini ${clase}" src="${esc(a.foto)}" alt="">` : `<span class="mini ${clase}">🍽️</span>`);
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
// Fotos de alimentos pequeñas (~40 % menos que antes) para que quepan más en localStorage.
const FOTO_ALIMENTO = [280, 0.6];
// Recomprime una vez las fotos guardadas con el tamaño antiguo, para liberar espacio.
async function encogerFotos() {
  let cambio = false;
  for (const a of S.nevera) {
    if (!a.foto?.startsWith('data:image/jpeg') || a.foto.length < 21000) continue;
    try {
      const f = await reducir(await (await fetch(a.foto)).blob(), ...FOTO_ALIMENTO);
      if (f.length < a.foto.length) { a.foto = f; cambio = true; }
    } catch { /* si falla, se queda la foto como estaba */ }
  }
  // Sin cambiar la fecha de guardado: así no pisa datos más nuevos de la nube.
  if (cambio) try { localStorage.setItem('ronis', JSON.stringify(S)); } catch { /* sin espacio: sigue como estaba */ }
}

// ---------- Vistas ----------
// ---------- Foto y nombre de la cuenta ----------
// Círculo con la foto de perfil o, si no hay, la inicial del nombre.
const avatar = (clase = '') => (S.perfil?.foto
  ? `<img class="avatar ${clase}" src="${esc(S.perfil.foto)}" alt="">`
  : `<span class="avatar ${clase}" aria-hidden="true">${S.perfil?.nombre ? esc(S.perfil.nombre.trim()[0].toUpperCase()) : ICON.usuario}</span>`);
function pintarAvatares() {
  $('.avatar-hoy').innerHTML = avatar('peq');
  $('.tabbar [data-ir="perfil"]').innerHTML = `${S.perfil?.foto ? avatar('tab') : ICON.usuario}Perfil`;
  for (const b of $$('.ficha-foto')) b.innerHTML = `${avatar('grande')}<span class="ficha-camara">${ICON.camara}</span>`; // ficha y hoja de editar
  for (const b of $$('[data-quitar-foto]')) b.hidden = !S.perfil?.foto;
  $('#ficha-nombre').textContent = S.perfil?.nombre || 'Tu nombre';
  $('#ficha-usuario').textContent = S.perfil?.usuario ? `@${S.perfil.usuario}` : '';
  $('#ficha-sub').textContent = cuenta?.email || (nubeConfigurada() ? 'Sin cuenta: inicia sesión abajo' : '');
}

// Hoja «Editar perfil»: foto, nombre (el que se ve), usuario (@) y email (solo lectura, es el de la cuenta).
function abrirEditar() {
  if (!S.perfil) return toast('Guarda primero tu objetivo y luego personaliza tu perfil');
  $('#dlg-editar').innerHTML = `${cabHoja('Editar perfil')}
    <div class="ficha">
      <button type="button" class="ficha-foto" data-cambiar-foto aria-label="Cambiar foto de perfil"></button>
      <button type="button" class="enlace" data-cambiar-foto>Cambiar foto</button>
      <button type="button" class="enlace rojo" data-quitar-foto>Quitar foto</button>
    </div>
    <form id="form-editar" novalidate>
      <div class="tarjeta lista campos">
        <label class="fila"><b>Nombre</b><input name="nombre" maxlength="30" autocomplete="name" placeholder="Cómo te llamas" enterkeyhint="next" value="${esc(S.perfil.nombre)}"></label>
        <label class="fila"><b>Usuario</b><input name="usuario" maxlength="21" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="@tu_usuario" enterkeyhint="done" value="${S.perfil.usuario ? `@${esc(S.perfil.usuario)}` : ''}"></label>
        <div class="fila"><b>Email</b><span class="valor-fijo">${esc(cuenta?.email || 'Sin cuenta')}</span></div>
      </div>
      <p class="nota">El <b>nombre</b> es el que ves en la app. El <b>usuario</b> es tu @: minúsculas, números, punto o guion bajo. El <b>email</b> es el de tu cuenta y solo sirve para entrar.</p>
      <button class="btn-blanco">Guardar</button>
    </form>`;
  pintarAvatares();
  $('#dlg-editar').showModal();
}
function guardarEditar(f) {
  const nombre = f.nombre.value.trim().replace(/\s+/g, ' ');
  const usuario = f.usuario.value.trim().replace(/^@/, '').toLowerCase();
  if (!nombre) return toast('Escribe tu nombre');
  if (usuario && !/^[a-z0-9._]{3,20}$/.test(usuario)) return toast('El usuario: de 3 a 20 letras sin tildes, números, punto o guion bajo');
  Object.assign(S.perfil, { nombre, usuario: usuario || null });
  if (!guardar()) return;
  $('#dlg-editar').close();
  pintarAvatares();
  $('#perfil-nombre').textContent = nombre; // sin recargar el formulario: no se pierden cambios sin guardar
  estadoMascota('salta');
  toast('Perfil actualizado ✓');
}
async function cambiarFotoPerfil(archivo) {
  if (!S.perfil) return toast('Guarda primero tu perfil con «Guardar objetivo»');
  try {
    S.perfil.foto = await reducir(archivo, 320, 0.8); // pequeña: se guarda y se sincroniza con el resto de datos
  } catch {
    return toast('No he podido abrir esa foto');
  }
  if (!guardar()) return;
  pintarAvatares();
  estadoMascota('salta');
  toast('Foto de perfil guardada 📸');
}

function ir(vista) {
  pintarAvatares();
  for (const s of $$('.vista')) s.classList.toggle('activa', s.id === vista);
  for (const b of $$('[data-ir]')) b.classList.toggle('activa', b.dataset.ir === vista);
  history.replaceState(null, '', '#' + vista);
  ({ hoy: renderHoy, nevera: renderNevera, recetas: renderRecetas, progreso: renderProgreso, perfil: renderPerfil })[vista]();
  scrollTo(0, 0);
}

function renderHoy() {
  const o = meta(), comidas = comidasHoy(), t = sumar(comidas), rest = o.kcal - t.kcal;
  $('#hoy-nombre').textContent = S.perfil?.nombre || 'Ronis';
  $('#hoy-fecha').textContent = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
  if (S.perfil) contar($('#kcal-rest'), Math.abs(rest));
  else $('#kcal-rest').textContent = '—'; // sin perfil no hay objetivo real: no inventamos 2.000 kcal
  $('#kcal-label').textContent = !S.perfil ? 'sin objetivo' : rest >= 0 ? 'kcal restantes' : 'kcal de más';
  const anillo = $('#anillo');
  anillo.style.strokeDashoffset = 100 - Math.min(100, (t.kcal / o.kcal) * 100);
  anillo.classList.toggle('pasado', rest < 0);
  anillo.classList.toggle('cero', t.kcal === 0);
  const extra = kcalEntrenoHoy();
  $('#kcal-resumen').innerHTML = S.perfil
    ? `${fmt(t.kcal)} de ${fmt(o.kcal)} kcal${extra ? ` · incluye ${fmt(extra)} de entreno` : ''}`
    : '<button class="enlace" data-ir="perfil">Configura tu objetivo en Perfil →</button>';
  $('#entrenos-hoy').innerHTML = S.entrenos.length
    ? `<h3>¿Has entrenado hoy?</h3><div class="chips">${S.entrenos.map((x) => {
      const hecho = hechosHoy().some((h) => h.id === x.id);
      return `<button class="chip" data-entreno-hoy="${x.id}" aria-pressed="${hecho}">${hecho ? '✓' : emoji(x)} ${esc(x.nombre)} <small>+${x.kcal} kcal</small></button>`;
    }).join('')}</div>`
    : '<button class="enlace" data-ir="perfil">+ Añade tus entrenamientos en Perfil</button>';
  const pesoHoy = S.pesos[hoy()], serie = seriePesos();
  $('#peso-hoy').hidden = !S.perfil;
  $('#peso-hoy').innerHTML = `<label class="fila">${ico('#40c8e0', ICON.bascula)}<div><b>Peso de hoy</b>
      <small>${serie.length ? `Tendencia ${dec(serie.at(-1)[2])} kg` : 'En ayunas, después del baño'}</small></div>
      <span class="campo-num"><input id="peso-input" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="0,0" value="${pesoHoy ? dec(pesoHoy) : ''}" aria-label="Peso de hoy en kg"><em>kg</em></span>
      <button class="chip chip-peq ${pesoHoy ? 'hecho' : ''}" data-guardar-peso>${pesoHoy ? '✓' : 'Guardar'}</button></label>`;
  $('#macros').innerHTML = [['Proteína', 'proteina', 'p'], ['Hidratos', 'carbos', 'c'], ['Grasas', 'grasas', 'g']]
    .map(([n, k, c]) => `<div class="macro ${c}"><b>${n}</b><span>${t[k]} g / ${o[k]} g</span><i><em style="--w:${Math.min(100, (t[k] / o[k]) * 100)}%"></em></i></div>`).join('');
  $('#comidas').hidden = !comidas.length;
  $('#comidas').innerHTML = comidas.map((c, i) => `<button class="fila aparece" style="--i:${i}" data-borrar-comida="${c.id}" aria-label="${esc(c.nombre)}, pulsa para borrarla">
      ${foto(alimento(c.ingredientes[0]?.id))}<div><b>${momento(c.ts)}</b><small>${esc(c.nombre)}</small></div><span>${c.kcal} kcal<small class="prot-comida">${c.proteina} g prot.</small></span>${ICON.chevron}</button>`).join('');
  if (!$('.mascota.salta, .mascota.piensa')) estadoMascota(rest < 0 ? 'preocupada' : '');
}

// Lista de la compra: sin repetidos (da igual mayúsculas).
function anadirACompra(nombres, avisar = true) {
  const hay = new Set(S.compra.map((c) => c.nombre.toLowerCase()));
  const nuevos = nombres.map((n) => String(n).trim().slice(0, 40)).filter((n) => n && !hay.has(n.toLowerCase()) && hay.add(n.toLowerCase()));
  if (!nuevos.length) return avisar && toast('Ya está en la lista');
  S.compra.push(...nuevos.map((nombre) => ({ id: uid(), nombre })));
  if (!guardar()) return;
  if ($('#nevera').classList.contains('activa')) renderNevera();
  if (avisar) toast(`🛒 Añadido a la lista de la compra: ${nuevos.join(', ')}`);
}
function renderNevera() {
  $('#lista-nevera').innerHTML = S.nevera.length
    ? S.nevera.map((a, i) => `<button class="alimento aparece ${a.cantidad === 0 ? 'agotado' : ''}" style="--i:${i};--tono:${tono(a.nombre)}" data-alimento="${a.id}">
        <div class="foto">${a.foto ? `<img src="${esc(a.foto)}" alt="">` : `<span>${esc(a.nombre[0] || '?')}</span>`}</div>
        <div class="pie"><b>${esc(a.nombre)}</b><small>${a.cantidad === 0 ? 'Se acabó'
          : a.cantidad > 0 ? `${ICON.nevera}Quedan ${fmt(Math.round(a.cantidad))} ${ud(a)}`
            : a.estimado ? ICON.caja + 'Estimado' : ICON.codigo + 'Etiqueta'}</small>${ICON.chevron}</div></button>`).join('')
    : vacio('Tu nevera está vacía. Escanea una etiqueta o haz una foto a un producto para empezar.');
  $('#compra').innerHTML = S.compra.map((c) => `<div class="fila"><button class="check-compra" data-comprado="${c.id}" aria-label="Comprado: ${esc(c.nombre)}"></button>
      <div><b>${esc(c.nombre)}</b></div></div>`).join('')
    + `<label class="fila anadir"><span class="mas-verde">${ICON.mas}</span><input id="compra-input" placeholder="Añadir a la lista" autocomplete="off" enterkeyhint="done" maxlength="40"></label>`;
}

// Alimentos que la IA recomienda comprar porque combinan con tu nevera.
function pintarSugeridos() {
  const enLista = new Set(S.compra.map((c) => c.nombre.toLowerCase()));
  $('#sugeridos').innerHTML = S.sugeridos.length
    ? `<p class="cab-seccion">Te vendría bien comprar</p>
      <div class="tarjeta lista">${S.sugeridos.map((s, i) => {
        const ya = enLista.has(s.nombre.toLowerCase());
        return `<div class="fila"><span class="emoji">${esc(s.emoji)}</span><div><b>${esc(s.nombre)}</b><small class="motivo">${esc(s.motivo)}</small></div>
          <button class="chip chip-peq ${ya ? 'hecho' : ''}" data-sugerido="${i}" ${ya ? 'disabled' : ''}>${ya ? '✓ En la lista' : '+ A la compra'}</button></div>`;
      }).join('')}</div>
      <button class="btn-gris ancho" data-recomendar>${ICON.carro}Otras ideas de compra</button>`
    : `<button class="btn-gris ancho" data-recomendar>${ICON.carro}¿Qué me conviene comprar?</button>
      <p class="nota">La IA te recomienda alimentos que combinan con los de tu nevera para hacer recetas mejores.</p>`;
}
async function recomendar() {
  try {
    cargando(true, ['Mirando tu nevera…', 'Pensando combinaciones…', 'Buscando lo que te falta…']);
    const { alimentos } = await recomendarCompra(S.nevera, S.perfil?.objetivo);
    const tengo = new Set(S.nevera.map((a) => a.nombre.toLowerCase()));
    S.sugeridos = alimentos.map((s) => ({ nombre: String(s.nombre).trim().slice(0, 40), emoji: String(s.emoji).slice(0, 8), motivo: String(s.motivo).slice(0, 160) }))
      .filter((s) => s.nombre && !tengo.has(s.nombre.toLowerCase())).slice(0, 6);
    guardar();
    cargando(false);
    pintarSugeridos();
    $('#sugeridos').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) {
    cargando(false);
    toast(mensajeError(e));
  }
}

const recetaManual = () => $('[name="modo-receta"]:checked').value === 'manual';
// Ingredientes que las recetas tienen que llevar sí o sí (ids de la nevera; se olvidan al cerrar la app).
const obligatorios = new Set();
function pintarObligatorios() {
  for (const id of obligatorios) if (!alimento(id)) obligatorios.delete(id); // si se borró de la nevera
  $('#obligatorios-receta').hidden = !S.nevera.length;
  $('#chips-obligatorios').innerHTML = S.nevera.map((a) => `<button class="chip" data-obligatorio="${a.id}" aria-pressed="${obligatorios.has(a.id)}">${obligatorios.has(a.id) ? '✓ ' : ''}${esc(a.nombre)}</button>`).join('');
}
function renderRecetas() {
  const r = restante(), manual = recetaManual();
  $('#macros-receta').hidden = !manual;
  pintarObligatorios();
  pintarSugeridos();
  $('#recetas-margen').hidden = manual;
  $('#recetas-margen').textContent = `Te faltan hoy ${fmt(r.kcal)} kcal, ${r.proteina} g de proteína, ${r.carbos} g de carbohidratos y ${r.grasas} g de grasa.`;
  $('#lista-recetas').innerHTML = S.recetas.length
    ? S.recetas.map((x, i) => {
      const tengo = x.ingredientes.filter((g) => g.enNevera);
      return `<article class="receta aparece" style="--i:${i};--tono:${tono(x.nombre)}">
        <div class="receta-img"><span>${esc(x.emoji)}</span></div>
        <h2>${esc(x.nombre)}</h2>
        <p class="sub">${x.kcal} kcal · ${x.proteina} g proteína · ${x.minutos} min</p>
        <div class="tarjeta lista">
          <div class="fila"><span class="ok">${ICON.check}</span>${ICON.nevera}<div><b>En tu nevera</b><small>${esc(tengo.map((g) => `${g.nombre} ${g.gramos} ${ud(alimento(g.id))}`).join(', ') || '—')}</small></div></div>
          ${x.faltan.length ? `<div class="fila"><span class="falta"></span>${ICON.carro}<div><b>Te falta: ${esc(x.faltan.join(', '))}</b></div>
            <button class="chip chip-peq" data-faltan="${i}">+ A la compra</button></div>` : ''}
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
  for (const k of ['altura', 'peso', 'edad', 'sexo', 'reposo', 'ajuste', 'experiencia']) if (p[k] != null) f[k].value = String(p[k] || '').replace('.', ',');
  f.pasos.value = p.pasos ?? '';
  f.fuerza.value = p.fuerza ?? 3;
  if (p.objetivo) f.querySelector(`[value="${p.objetivo}"]`).checked = true;
  f.key.value = localStorage.getItem('ronis-key') || '';
  mostrarProveedor();
  $('#perfil-nombre').textContent = p.nombre || 'Ronis';
  renderEntrenos();
  renderGrasaFila();
  renderCuenta();
  previewObjetivo();
}
// Debajo de «API key»: qué IA se va a usar según cómo empieza la clave.
function mostrarProveedor() {
  const key = $('#form-perfil').key.value.trim();
  $('#ia-proveedor').textContent = { gemini: 'Gemini · gratis', claude: 'Claude' }[proveedor(key)] || 'Sin clave';
}
function renderCuenta() {
  pintarAvatares();
  $('#cuenta-seccion').hidden = !nubeConfigurada();
  if (!nubeConfigurada()) return;
  $('#cuenta').innerHTML = cuenta
    ? `<div class="fila">${avatar('fila')}<div><b>${esc(S.perfil?.nombre || cuenta.email)}</b><small>${esc(cuenta.email)} · ${esc(estadoNube || 'Sincronizado')}</small></div></div>
       <button type="button" class="fila boton-rojo" data-salir>Cerrar sesión</button>`
    : `<button type="button" class="fila" data-abrir-login>${ico('#0a84ff', ICON.usuario)}<div><b>Iniciar sesión</b>
         <small>${esc(estadoNube || 'Guarda tus datos en la nube y úsalos en todos tus dispositivos')}</small></div>${ICON.chevron}</button>`;
}

// ---------- Hoja de inicio de sesión ----------
let modoLogin = 'entrar';
function pintarLogin(email = '') {
  const nueva = modoLogin === 'crear';
  $('#dlg-login').innerHTML = `${cabHoja('Cuenta')}
    <div class="mascota-guia peq">${mascota()}</div>
    <p class="sub centro">${nueva ? 'Crea tu cuenta para guardar tus datos en la nube.' : 'Entra para tener tus datos en cualquier dispositivo.'}</p>
    <div class="seg dos" role="radiogroup" aria-label="Tipo de acceso">
      <label><input type="radio" name="modo-login" value="entrar" ${nueva ? '' : 'checked'}>Entrar</label>
      <label><input type="radio" name="modo-login" value="crear" ${nueva ? 'checked' : ''}>Crear cuenta</label>
    </div>
    <form id="form-login" novalidate>
      <div class="tarjeta lista campos">
        <label class="fila"><b>Email</b><input name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" enterkeyhint="next" placeholder="tu@email.com" value="${esc(email)}"></label>
        <label class="fila"><b>Contraseña</b><input name="password" type="password" autocomplete="${nueva ? 'new-password' : 'current-password'}" enterkeyhint="go" placeholder="${nueva ? 'Mínimo 8 caracteres' : 'Obligatoria'}"></label>
      </div>
      <p class="nota">Solo tú puedes ver tus datos. La API key de la IA no se sube.</p>
      <button class="btn-blanco">${nueva ? 'Crear cuenta' : 'Entrar'}</button>
    </form>`;
}
function abrirLogin() {
  pintarLogin();
  $('#dlg-login').showModal();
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
  const p = leerPerfil().altura ? leerPerfil() : { ...S.perfil }; // desde Progreso el formulario de Perfil puede estar vacío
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
      ${p.campo ? `<label class="tarjeta lista campos medida"><span class="fila"><b>${p.t}</b><span class="campo-num grande"><input id="med-input" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="next" value="${med[p.campo]}" placeholder="0"><em>cm</em></span></span></label>` : ''}`;
  const siguiente = p.fin ? 'Guardar en mi perfil' : med.paso === 0 ? 'Empezar' : pasos[med.paso + 1].fin ? 'Ver resultado' : 'Siguiente';
  $('#dlg-grasa').innerHTML = `${cabHoja('% de grasa')}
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
  previewObjetivo();
  if ($('#progreso').classList.contains('activa')) renderProgreso();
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
    + `<button type="button" class="fila anadir" data-nuevo-entreno><span class="mas-verde">${ICON.mas}</span><div>Añadir entrenamiento</div></button>`;
}
function leerPerfil() {
  const f = $('#form-perfil');
  return {
    nombre: S.perfil?.nombre || '', usuario: S.perfil?.usuario || null, altura: num(f.altura.value), peso: num(f.peso.value), edad: num(f.edad.value),
    sexo: f.sexo.value, reposo: num(f.reposo.value), pasos: num(f.pasos.value), objetivo: f.objetivo.value,
    ajuste: num(f.ajuste.value), experiencia: f.experiencia.value, fuerza: num(f.fuerza.value),
    correccion: S.perfil?.correccion || 0, grasa: S.perfil?.grasa || 0, foto: S.perfil?.foto || null,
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
// ---------- Progreso ----------
const nombreDia = (f) => (f === hoy() ? 'Hoy' : diasEntre(f, hoy()) === 1 ? 'Ayer'
  : new Date(`${f}T12:00`).toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' }));
const kcalSigno = (b) => `${b > 0 ? '+' : b < 0 ? '−' : ''}${fmt(Math.abs(b))}`;
let diasHistorial = 30;
function renderProgreso() {
  if (!S.perfil) {
    $('#semana').innerHTML = vacio('Configura tu objetivo en Perfil para ver tu progreso.');
    $('#grafica-dias').innerHTML = $('#historial').innerHTML = $('#progreso-real').innerHTML = $('#proyeccion').innerHTML = '';
    return;
  }
  const p = S.perfil, h = historial(p, S, hoy(), diasHistorial), r = resumenSemana(h), bien = (b) => (balanceBueno(p.objetivo, b) ? 'bien' : 'mal');
  $('#semana').innerHTML = r
    ? `<div class="tarjeta resumen-semana aparece">
        <div><b>${fmt(r.comidas)}</b><small>kcal comidas</small></div>
        <div><b>${fmt(r.quemadas)}</b><small>kcal quemadas</small></div>
        <div><b class="${bien(r.balance)}">${kcalSigno(r.balance)}</b><small>balance ≈ ${kg(r.kg)}</small></div>
      </div><p class="nota">Media por día, de ${r.dias} día${r.dias > 1 ? 's' : ''} con comidas registradas.</p>`
    : vacio('Registra lo que comes y aquí verás tu semana.');

  // Barras de 14 días: comidas (verde si van con tu objetivo, naranja si no) y una raya con lo quemado.
  const d14 = h.slice(0, 14).reverse(), W = 320, H = 120, paso = W / Math.max(d14.length, 7);
  const max = Math.max(1, ...d14.flatMap((d) => [d.comidas || 0, d.quemadas])) * 1.1, y = (v) => H - (v / max) * H;
  $('#grafica-dias').hidden = !d14.length;
  $('#grafica-dias').innerHTML = `<svg class="barras-dias" viewBox="0 0 ${W} ${H + 18}" role="img" aria-label="Kcal comidas y quemadas de los últimos días">
      ${d14.map((d, i) => {
        const x = i * paso + paso * 0.2, w = paso * 0.6;
        return `${d.comidas != null ? `<rect class="${bien(d.balance)}" style="--i:${i}" x="${x}" y="${y(d.comidas)}" width="${w}" height="${H - y(d.comidas)}" rx="3"/>` : ''}
          <line class="gasto" x1="${x - 2}" x2="${x + w + 2}" y1="${y(d.quemadas)}" y2="${y(d.quemadas)}"/>
          <text x="${x + w / 2}" y="${H + 14}">${+d.fecha.slice(8)}</text>`;
      }).join('')}</svg>
    <div class="leyenda"><span><i style="background:var(--lima)"></i>Comidas</span><span><i style="background:#fff"></i>Quemadas</span><span><i style="background:var(--naranja)"></i>Fuera de objetivo</span></div>`;

  $('#historial').innerHTML = h.map((d, i) => `<div class="fila dia aparece" style="--i:${Math.min(i, 10)}">
      <div><b>${nombreDia(d.fecha)}</b>
        <small>${d.comidas != null ? `${fmt(d.comidas)} comidas · ${fmt(d.quemadas)} quemadas` : `Sin comidas · ${fmt(d.quemadas)} quemadas`}${d.entreno ? ` · 💪 ${fmt(d.entreno)}` : ''}</small></div>
      <div class="dia-der"><b class="${d.balance == null ? '' : bien(d.balance)}">${d.balance == null ? '—' : `${kcalSigno(d.balance)} kcal`}</b>
        <small>${dec(d.peso)} kg${d.pesado ? ' · pesado' : ''}</small></div></div>`).join('')
    || vacio('Aún no hay días registrados.');
  // Si se ha llegado al límite puede haber días más antiguos.
  if (h.length === diasHistorial) $('#historial').insertAdjacentHTML('beforeend', '<button class="fila anadir" data-mas-dias><span class="mas-verde">' + ICON.mas + '</span><div>Ver 30 días más</div></button>');

  renderProyeccion(p);
  renderProgresoReal(p, true);
}

function previewObjetivo() {
  const p = leerPerfil();
  const f = $('#form-perfil'), ok = p.altura && p.peso && p.edad;
  f.reposo.placeholder = ok ? `auto: ${fmt(bmr(p))}` : 'auto';
  $('#ajuste-fila').hidden = p.objetivo === 'mantener';
  $('#ajuste-label').textContent = p.objetivo === 'superavit' ? 'Superávit diario' : 'Déficit diario';
  if (!ok) {
    $('#obj-kcal').textContent = '–'; $('#obj-macros').textContent = 'Rellena altura, peso y edad';
    $('#obj-entrenos').textContent = $('#obj-nota').textContent = '';
    return;
  }
  const o = objetivos(p), rec = recomendado(p.objetivo, gastoBase(p), p.peso), aj = Math.abs(ajusteDiario(p));
  f.ajuste.placeholder = `recom. ${rec}`;
  const rango = Object.assign($('#ajuste-rango'), { max: p.objetivo === 'superavit' ? 800 : 1200, value: aj });
  rango.style.setProperty('--pct', `${((rango.value - rango.min) / (rango.max - rango.min)) * 100}%`); // relleno del deslizador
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
  $('#dlg-entreno').innerHTML = `${cabHoja('Nuevo entrenamiento')}
    <p class="cab-seccion">Tipo</p>
    <div class="tipos">${Object.entries(ENTRENOS).map(([k, t]) => `<button class="chip" data-tipo="${k}" aria-pressed="${ent.tipo === k}">${t.emoji} ${t.nombre}</button>`).join('')}</div>
    <form id="form-entreno">
      <p class="cab-seccion">Detalles</p>
      <div class="tarjeta lista campos">
        <label class="fila"><b>Nombre</b><input name="nombre" value="${esc(ent.nombre)}" maxlength="30" placeholder="Obligatorio" enterkeyhint="next" required></label>
        <label class="fila"><b>Duración</b><input name="minutos" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="next" value="${ent.minutos}" required><em>min</em></label>
        <label class="fila"><b>Calorías aprox.</b><input name="kcal" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="done" value="${kcalEnt()}" required><em>kcal</em></label>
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
  d.innerHTML = `${cabHoja('Registrar comida')}
    ${S.favoritas.length ? `<p class="cab-seccion">Favoritas</p><div class="chips">${S.favoritas.map((f) => `<span class="chip chip-fav"><button data-fav="${f.id}">${ICON.marcador}${esc(f.nombre)}</button><button class="icono" data-quitar-fav="${f.id}" aria-label="Quitar ${esc(f.nombre)} de favoritas">${ICON.cerrar}</button></span>`).join('')}</div>` : ''}
    <div class="cab-reg">${foto(alimento(reg.ingredientes[0]?.id))}<input id="reg-nombre" class="campo-titulo" maxlength="60" placeholder="${esc(nombreAuto())}" value="${esc(reg.nombre)}" enterkeyhint="done" aria-label="Nombre de la comida"></div>
    <p class="cab-seccion">Ingredientes</p>
    <div class="tarjeta lista ingredientes">
      ${reg.ingredientes.map((g, i) => {
        const a = alimento(g.id);
        return a ? `<div class="fila">${foto(a, 'peq')}<div><b>${esc(a.nombre)}</b></div>
          <span class="campo-num"><input class="gramos" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" data-i="${i}" value="${g.gramos}" aria-label="${ud(a) === 'ml' ? 'Mililitros' : 'Gramos'} de ${esc(a.nombre)}"><em>${ud(a)}</em></span>
          <button class="icono quitar" data-quitar="${i}" aria-label="Quitar ${esc(a.nombre)}">${ICON.cerrar}</button></div>` : '';
      }).join('')}
      <label class="fila anadir"><span class="mas-verde">${ICON.mas}</span><input id="reg-buscar" type="search" autocomplete="off" enterkeyhint="search" placeholder="Añadir ingrediente: escribe para buscar" aria-label="Buscar alimento de la nevera"></label>
      <div id="reg-resultados"></div>
    </div>
    <p class="cab-seccion">Preparación</p>
    <div class="chips">${Object.entries(PREP_TXT).map(([k, [t, ic]]) => `<button class="chip" data-prep="${k}" aria-pressed="${reg.prep === k}">${ICON[ic]}${t}</button>`).join('')}</div>
    <div class="tarjeta lista campos">
      <label class="fila">${ico('#ffd60a', ICON.gota)}<b>Aceite añadido</b><span class="campo-num"><input id="reg-aceite" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${reg.aceite}"><em>g</em></span></label>
      <label class="fila switch">${ico('#0a84ff', ICON.marcador)}<b>Guardar combinación</b><input id="reg-fav" type="checkbox" role="switch" ${reg.fav ? 'checked' : ''}></label>
    </div>
    <p class="cab-seccion">Total</p>
    <div class="tarjeta totales" id="reg-totales"></div>
    <p class="nota" id="reg-prot"></p>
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
  // Proteína repartida en ~4 comidas: así se aprovecha mejor para el músculo.
  const minimo = Math.max(20, Math.round(meta().proteina / 4)), aviso = $('#reg-prot');
  aviso.className = `nota ${t.proteina < minimo ? 'mal' : 'bien'}`;
  aviso.textContent = !itemsRegistro().length ? ''
    : t.proteina < minimo ? `⚠️ Poca proteína para una comida: intenta llegar a unos ${minimo} g (te faltan ${minimo - t.proteina} g).`
      : `✓ Buena proteína para una comida (${minimo} g o más).`;
}
function confirmarRegistro() {
  const items = itemsRegistro();
  if (!items.length) return toast('Añade al menos un ingrediente con gramos');
  const aceite = num(reg.aceite), t = nutrientes(items, aceite), nombre = reg.nombre.trim() || nombreAuto();
  (S.dias[hoy()] ??= []).push({
    id: uid(), ts: Date.now(), nombre, preparacion: reg.prep, aceite, ...t,
    ingredientes: items.map((x) => ({ id: x.food.id, nombre: x.food.nombre, gramos: x.gramos })),
  });
  // Descuenta de la nevera los alimentos con cantidad; lo que se acaba va a la lista de la compra.
  const agotados = [];
  for (const { food, gramos } of items) {
    if (food.cantidad == null) continue;
    food.cantidad = Math.max(0, Math.round(food.cantidad - gramos));
    if (food.cantidad === 0) agotados.push(food.nombre);
  }
  if (agotados.length) anadirACompra(agotados, false);
  if (reg.fav) {
    S.favoritas = S.favoritas.filter((f) => f.nombre !== nombre);
    S.favoritas.push({ id: uid(), nombre, ingredientes: reg.ingredientes, prep: reg.prep, aceite });
  }
  if (!guardar()) return;
  $('#dlg-registro').close();
  ir('hoy');
  estadoMascota('salta');
  toast(`+${t.kcal} kcal · ${nombre}${agotados.length ? ` · 🛒 Se acabó: ${agotados.join(', ')}` : ''}`);
}

// ---------- Alimentos de la nevera ----------
let editando;
function abrirAlimento(a) {
  editando = a;
  const existe = S.nevera.includes(a);
  $('#dlg-alimento').innerHTML = `${cabHoja(existe ? 'Editar alimento' : 'Nuevo alimento')}
    <form id="form-alimento">
      ${a.foto ? `<img class="foto-grande" src="${esc(a.foto)}" alt="">` : ''}
      <input class="campo-titulo" name="nombre" maxlength="40" value="${esc(a.nombre)}" placeholder="Nombre del alimento" enterkeyhint="next" required aria-label="Nombre">
      <p class="etiqueta-tipo ${a.estimado ? 'estimado' : ''}">${a.estimado ? ICON.caja + 'Valores estimados por la IA: revísalos' : a.foto ? ICON.codigo + 'Leído de la etiqueta' : 'Introduce los valores de la etiqueta'}</p>
      <p class="cab-seccion">Por cada 100 <span class="u-ali">${ud(a)}</span></p>
      <div class="seg" role="radiogroup" aria-label="Unidad">
        <label><input type="radio" name="unidad" value="g" ${ud(a) === 'g' ? 'checked' : ''}>Sólido (g)</label>
        <label><input type="radio" name="unidad" value="ml" ${ud(a) === 'ml' ? 'checked' : ''}>Líquido (ml)</label>
      </div>
      <div class="tarjeta lista campos">
        ${[['kcal', 'Calorías', 'kcal', '#ff453a', ICON.llama], ['proteina', 'Proteína', 'g', '#bf5af2', ICON.pesa], ['carbos', 'Carbohidratos', 'g', '#30d158', ICON.hoja], ['grasas', 'Grasas', 'g', '#ff9f0a', ICON.gota]].map(([k, t, u, c, ic], i, arr) =>
          `<label class="fila">${ico(c, ic)}<b>${t}</b><input name="${k}" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="${i < arr.length - 1 ? 'next' : 'done'}" placeholder="0" value="${String(a[k] ?? '').replace('.', ',')}" required><em>${u}</em></label>`).join('')}
      </div>
      <p class="cab-seccion">En casa (opcional)</p>
      <div class="tarjeta lista campos"><label class="fila">${ico('#64d2ff', ICON.nevera)}<b>Cantidad</b>
        <input name="cantidad" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="Sin contar" value="${a.cantidad ?? ''}"><em class="u-ali">${ud(a)}</em></label></div>
      <p class="nota">Si la pones, se descuenta al registrar comidas y, cuando se acaba, va a la lista de la compra.</p>
      <button class="btn-blanco">${existe ? 'Guardar cambios' : 'Guardar en la nevera'}</button>
      ${existe ? '<button type="button" class="btn-peligro" data-borrar-alimento>Borrar de la nevera</button>' : ''}
    </form>`;
  $('#dlg-alimento').showModal();
}

// ---------- Código de barras (Open Food Facts) ----------
function abrirCodigo() {
  $('#dlg-codigo').innerHTML = `${cabHoja('Código de barras')}
    <div class="mascota-guia peq">${mascota()}</div>
    <div class="tarjeta lista campos"><label class="fila"><b>Código</b>
      <input id="codigo-input" inputmode="numeric" autocomplete="off" enterkeyhint="search" placeholder="Los números de debajo"></label></div>
    ${'BarcodeDetector' in window ? `<button class="btn-gris ancho" data-codigo-foto>${ICON.camara}Leerlo de una foto</button>` : ''}
    <p class="nota">Escribe los números que hay debajo de las barras (8 o 13 cifras). Los valores vienen de Open Food Facts, una base de datos libre: no gasta IA.</p>
    <button class="btn-blanco" data-buscar-codigo>Buscar producto</button>`;
  $('#dlg-codigo').showModal();
}
async function buscarCodigo() {
  const codigo = $('#codigo-input').value.replace(/\D/g, '');
  if (codigo.length < 8 || codigo.length > 14) return toast('El código tiene entre 8 y 13 números');
  const boton = $('[data-buscar-codigo]'), listo = () => { boton.disabled = false; boton.textContent = 'Buscar producto'; };
  boton.disabled = true;
  boton.textContent = 'Buscando…';
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${codigo}.json?fields=product_name,product_name_es,brands,nutriments,quantity,product_quantity_unit,nutrition_data_per`, { signal: AbortSignal.timeout(15000) });
    const j = await r.json();
    const n = j.product?.nutriments;
    listo();
    if (j.status !== 1 || !n) return toast('Ese producto no está en Open Food Facts. Prueba a escanear la etiqueta.');
    $('#dlg-codigo').close();
    const kcal = n['energy-kcal_100g'] ?? (n.energy_100g ? n.energy_100g / 4.184 : 0); // a veces solo viene en kJ
    abrirAlimento({
      nombre: String(j.product.product_name_es || j.product.product_name || `Producto ${codigo}`).trim().slice(0, 40),
      kcal: r1(kcal), proteina: r1(n.proteins_100g), carbos: r1(n.carbohydrates_100g), grasas: r1(n.fat_100g), estimado: false,
      unidad: /ml/i.test(j.product.nutrition_data_per || '') || j.product.product_quantity_unit === 'ml' || /\d\s*(ml|cl|l)\b/i.test(j.product.quantity || '') ? 'ml' : 'g',
    });
  } catch {
    listo();
    toast('No se pudo buscar el producto. Revisa la conexión.');
  }
}
// Solo en navegadores con lector de códigos (Android/Chrome); en iPhone se escribe el número.
async function leerCodigoDeFoto(archivo) {
  try {
    const [c] = await new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }).detect(await createImageBitmap(archivo));
    if (!c) return toast('No veo ningún código en la foto. Escribe los números.');
    $('#codigo-input').value = c.rawValue;
    buscarCodigo();
  } catch {
    toast('No he podido leer la foto. Escribe los números.');
  }
}

// ---------- Compartir alimentos ----------
function abrirCompartir() {
  $('#dlg-compartir').innerHTML = `${cabHoja('Compartir alimentos')}
    <p class="cab-seccion">Enviar</p>
    ${S.nevera.length
      ? `<div class="tarjeta lista campos">${S.nevera.map((a) => `<label class="fila switch">${foto(a, 'peq')}<b>${esc(a.nombre)}</b>
          <input type="checkbox" role="switch" value="${a.id}" checked aria-label="Enviar ${esc(a.nombre)}"></label>`).join('')}</div>
        <button class="btn-blanco" data-enviar-alimentos>${ICON.compartir}Compartir enlace</button>
        <p class="nota">Se envían el nombre y los valores por 100 g, sin fotos.</p>`
      : '<p class="vacio">Tu nevera está vacía.</p>'}
    <p class="cab-seccion">Recibir</p>
    <div class="tarjeta lista campos"><label class="fila"><b>Enlace</b>
      <input id="enlace-recibido" placeholder="Pega aquí el enlace" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="done"></label></div>
    <button class="btn-gris ancho" data-recibir-alimentos>Ver alimentos del enlace</button>
    <p class="nota">En iPhone, si el enlace se abre en Safari en vez de en la app, cópialo y pégalo aquí.</p>`;
  $('#dlg-compartir').showModal();
}
async function enviarAlimentos() {
  const ids = $$('#dlg-compartir input[type="checkbox"]:checked').map((i) => i.value);
  const lista = S.nevera.filter((a) => ids.includes(a.id));
  if (!lista.length) return toast('Elige al menos un alimento');
  const url = `${location.origin}${location.pathname}#importar=${codificarAlimentos(lista)}`;
  const texto = `Te paso ${lista.length} alimento${lista.length > 1 ? 's' : ''} de mi nevera de Ronis 🧊`;
  if (navigator.share) {
    try { return await navigator.share({ title: 'Ronis', text: texto, url }); }
    catch (e) { if (e.name === 'AbortError') return; } // canceló el menú de compartir
  }
  try {
    await navigator.clipboard.writeText(`${texto}\n${url}`);
    toast('Enlace copiado: pégalo en WhatsApp');
  } catch {
    prompt('Copia este enlace:', url);
  }
}
let recibidos = [];
function mostrarRecibidos(lista) {
  recibidos = lista;
  const tengo = new Set(S.nevera.map((a) => a.nombre.toLowerCase()));
  const d = $('#dlg-compartir');
  d.innerHTML = `${cabHoja('Añadir a tu nevera')}
    <p class="sub centro">Te han pasado ${lista.length} alimento${lista.length > 1 ? 's' : ''}. Los que ya tienes salen desmarcados.</p>
    <div class="tarjeta lista campos">${lista.map((a, i) => {
      const ya = tengo.has(a.nombre.toLowerCase());
      return `<label class="fila switch"><div><b>${esc(a.nombre)}</b><small>${ya ? 'Ya lo tienes · ' : ''}${dec(a.kcal, 0)} kcal · P ${dec(a.proteina)} g por 100 ${ud(a)}</small></div>
        <input type="checkbox" role="switch" value="${i}" ${ya ? '' : 'checked'} aria-label="Añadir ${esc(a.nombre)}"></label>`;
    }).join('')}</div>
    <button class="btn-blanco" data-anadir-recibidos>Añadir a mi nevera</button>`;
  if (!d.open) d.showModal();
}
function anadirRecibidos() {
  const nuevos = $$('#dlg-compartir input[type="checkbox"]:checked').map((i) => ({ ...recibidos[+i.value], id: uid() }));
  if (!nuevos.length) return toast('No has elegido ninguno');
  S.nevera.unshift(...nuevos);
  if (!guardar()) return;
  $('#dlg-compartir').close();
  ir('nevera');
  estadoMascota('salta');
  toast(`${nuevos.length} alimento${nuevos.length > 1 ? 's' : ''} añadido${nuevos.length > 1 ? 's' : ''} a tu nevera 🧊`);
}

let modo = 'auto';
async function escanear(file) {
  try {
    cargando(true, FRASES[modo === 'producto' ? 'producto' : 'etiqueta']);
    const [grande, mini] = await Promise.all([reducir(file, 1280, 0.85), reducir(file, ...FOTO_ALIMENTO)]);
    const r = await analizarFoto(grande.split(',')[1], modo);
    cargando(false);
    abrirAlimento({ nombre: String(r.nombre).slice(0, 40), kcal: r1(r.kcal), proteina: r1(r.proteina), carbos: r1(r.carbos), grasas: r1(r.grasas), estimado: !!r.estimado, unidad: r.unidad === 'ml' ? 'ml' : 'g', foto: mini });
  } catch (e) {
    cargando(false);
    toast(mensajeError(e));
  }
}

async function sugerir() {
  if (!S.nevera.length) return toast('Añade alimentos a la nevera primero');
  const manual = recetaManual();
  const objetivo = manual
    ? Object.fromEntries(['kcal', 'proteina', 'carbos', 'grasas'].map((k) => [k, Math.min(Math.round(num($(`#mr-${k}`).value)), k === 'kcal' ? 4000 : 400)]))
    : restante();
  if (manual && !Object.values(objetivo).some((v) => v > 0)) return toast('Pon al menos las calorías o algún macro');
  try {
    cargando(true, FRASES.receta);
    const { recetas } = await sugerirRecetas(S.nevera, objetivo, manual, S.nevera.filter((a) => obligatorios.has(a.id)).map((a) => a.nombre),
      $('[name="sabor-receta"]:checked').value);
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
  else if (d.accion === 'compartir') abrirCompartir();
  else if (d.exportar !== undefined) exportarDatos();
  else if (d.recomendar !== undefined) recomendar();
  else if (d.sugerido) { anadirACompra([S.sugeridos[+d.sugerido].nombre]); pintarSugeridos(); }
  else if (d.obligatorio) {
    obligatorios.has(d.obligatorio) ? obligatorios.delete(d.obligatorio) : obligatorios.add(d.obligatorio);
    pintarObligatorios();
  }
  else if (d.editarPerfil !== undefined) abrirEditar();
  else if (d.cambiarFoto !== undefined) $('#foto-perfil').click();
  else if (d.quitarFoto !== undefined) {
    S.perfil.foto = null;
    if (guardar()) { pintarAvatares(); toast('Foto quitada'); }
  }
  else if (d.accion === 'codigo') abrirCodigo();
  else if (d.faltan) anadirACompra(S.recetas[+d.faltan].faltan);
  else if (d.comprado) {
    t.closest('.fila').classList.add('tachado');
    setTimeout(() => { S.compra = S.compra.filter((c) => c.id !== d.comprado); guardar(); renderNevera(); }, 350);
  }
  else if (d.buscarCodigo !== undefined) buscarCodigo();
  else if (d.codigoFoto !== undefined) $('#codigo-archivo').click();
  else if (d.masDias !== undefined) { diasHistorial += 30; renderProgreso(); }
  else if (d.enviarAlimentos !== undefined) enviarAlimentos();
  else if (d.recibirAlimentos !== undefined) {
    const lista = decodificarAlimentos($('#enlace-recibido').value);
    lista ? mostrarRecibidos(lista) : toast('Ese enlace no es válido. Cópialo entero desde el mensaje.');
  } else if (d.anadirRecibidos !== undefined) anadirRecibidos();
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
  else if (d.anadirIng) anadirIngrediente(d.anadirIng);
  else if (d.prep) { reg.prep = d.prep; reg.aceite = PREPARACION[d.prep]; pintarRegistro(); }
  else if (d.quitarFav) {
    const f = S.favoritas.find((x) => x.id === d.quitarFav);
    if (confirm(`¿Quitar «${f.nombre}» de favoritas?`)) { S.favoritas = S.favoritas.filter((x) => x !== f); if (guardar()) pintarRegistro(); }
  } else if (d.fav) {
    const f = S.favoritas.find((x) => x.id === d.fav);
    Object.assign(reg, structuredClone({ nombre: f.nombre, ingredientes: f.ingredientes, prep: f.prep, aceite: f.aceite }));
    pintarRegistro();
  } else if (d.entrenoHoy) {
    const x = S.entrenos.find((e) => e.id === d.entrenoHoy), lista = hechosHoy(), ya = lista.find((h) => h.id === x.id);
    S.hechos[hoy()] = ya ? lista.filter((h) => h !== ya) : [...lista, { id: x.id, nombre: x.nombre, kcal: x.kcal }];
    if (!guardar()) return;
    renderHoy();
    if (!ya) { estadoMascota('salta'); toast(`${emoji(x)} ${x.nombre}: +${x.kcal} kcal para comer hoy`); }
  } else if (d.abrirLogin !== undefined) abrirLogin();
  else if (d.salir !== undefined) {
    if (!confirm('¿Cerrar sesión? Tus datos siguen en este dispositivo y en tu cuenta.')) return;
    salir().catch(() => {}).finally(() => { cuenta = null; estadoNube = ''; renderCuenta(); toast('Sesión cerrada'); });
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
    renderProgreso();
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
    if (t.classList.contains('mascota-hoy')) return tocarRonis(t);
    estadoMascota('salta');
    toast(alAzar(FRASES.mascota));
  }
});

document.addEventListener('change', (e) => {
  if (e.target.name === 'modo-receta') renderRecetas();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'peso-input') { e.preventDefault(); guardarPeso(); }
  if (e.key === 'Enter' && e.target.id === 'codigo-input') { e.preventDefault(); buscarCodigo(); }
  if (e.key === 'Enter' && e.target.id === 'compra-input') { e.preventDefault(); anadirACompra([e.target.value]); }
  if (e.key === 'Enter' && e.target.id === 'med-input') { e.preventDefault(); moverPaso(1); }
});

$('#dlg-registro').addEventListener('input', (e) => {
  const t = e.target;
  if (t.matches('.gramos')) reg.ingredientes[+t.dataset.i].gramos = t.value;
  else if (t.id === 'reg-aceite') reg.aceite = t.value;
  else if (t.id === 'reg-buscar') return pintarBusqueda(t.value);
  else if (t.id === 'reg-nombre') return (reg.nombre = t.value);
  else if (t.id === 'reg-fav') return (reg.fav = t.checked);
  totalesRegistro();
});
// Buscador de ingredientes: sin tildes ni mayúsculas; con el campo vacío y enfocado enseña toda la nevera.
const sinTildes = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function pintarBusqueda(texto) {
  const q = sinTildes(texto.trim()), lista = S.nevera.filter((a) => sinTildes(a.nombre).includes(q)).slice(0, 8);
  $('#reg-resultados').innerHTML = lista.length
    ? lista.map((a) => `<button type="button" class="fila resultado" data-anadir-ing="${a.id}">${foto(a, 'peq')}<div><b>${esc(a.nombre)}</b><small>${dec(a.kcal, 0)} kcal · P ${dec(a.proteina)} g por 100 ${ud(a)}</small></div></button>`).join('')
    : `<p class="fila sin-resultados">No hay «${esc(texto.trim())}» en tu nevera</p>`;
}
function anadirIngrediente(id) {
  reg.ingredientes.push({ id, gramos: 100 });
  pintarRegistro();
  $$('.gramos').at(-1)?.select();
}
$('#dlg-registro').addEventListener('focusin', (e) => { if (e.target.id === 'reg-buscar') pintarBusqueda(e.target.value); });
$('#dlg-registro').addEventListener('keydown', (e) => {
  if (e.target.id !== 'reg-buscar' || e.key !== 'Enter') return;
  e.preventDefault();
  const primero = $('#reg-resultados [data-anadir-ing]'); // Intro añade el primero de la lista
  if (primero) anadirIngrediente(primero.dataset.anadirIng);
});

$('#dlg-alimento').addEventListener('change', (e) => {
  if (e.target.name === 'unidad') $$('#dlg-alimento .u-ali').forEach((x) => { x.textContent = e.target.value; });
});
$('#dlg-alimento').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target, datos = { nombre: f.nombre.value.trim() };
  for (const k of ['kcal', 'proteina', 'carbos', 'grasas']) datos[k] = r1(f[k].value);
  datos.unidad = f.unidad.value;
  datos.cantidad = f.cantidad.value.trim() ? Math.round(num(f.cantidad.value)) : null; // vacío = no se lleva la cuenta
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

$('#dlg-login').addEventListener('change', (e) => {
  if (e.target.name !== 'modo-login') return;
  modoLogin = e.target.value;
  pintarLogin($('#form-login').email.value);
});
$('#dlg-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, email = f.email.value.trim(), pass = f.password.value, nueva = modoLogin === 'crear';
  if (!/^\S+@\S+\.\S+$/.test(email)) return toast('Escribe un email válido');
  if (pass.length < (nueva ? 8 : 1)) return toast(nueva ? 'La contraseña debe tener al menos 8 caracteres' : 'Escribe tu contraseña');
  const boton = f.querySelector('.btn-blanco');
  boton.disabled = true;
  boton.textContent = 'Un momento…';
  try {
    const u = nueva ? await crearCuenta(email, pass) : await entrar(email, pass);
    if (!u) {
      $('#dlg-login').close();
      return toast('Te he enviado un email 📧 Confírmalo y luego entra con tu contraseña');
    }
    cuenta = u;
    $('#dlg-login').close();
    await sincronizar(true);
    renderCuenta();
    estadoMascota('salta');
    toast('¡Dentro! Tus datos se guardan en tu cuenta ☁️');
  } catch (err) {
    toast(mensajeNube(err));
    boton.disabled = false;
    boton.textContent = nueva ? 'Crear cuenta' : 'Entrar';
  }
});

$('#dlg-editar').addEventListener('submit', (e) => {
  e.preventDefault();
  guardarEditar(e.target);
});
$('#foto-perfil').addEventListener('change', (e) => {
  const archivo = e.target.files[0];
  e.target.value = '';
  if (archivo) cambiarFotoPerfil(archivo);
});
$('#codigo-archivo').addEventListener('change', (e) => {
  const archivo = e.target.files[0];
  e.target.value = '';
  if (archivo) leerCodigoDeFoto(archivo);
});
$('#importar-archivo').addEventListener('change', (e) => {
  const archivo = e.target.files[0];
  e.target.value = '';
  if (archivo) importarDatos(archivo);
});

$('#archivo').addEventListener('change', (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (file) escanear(file);
});

$('#form-perfil').addEventListener('input', (e) => {
  const f = e.currentTarget;
  e.target.closest('.fila')?.classList.remove('error');
  if (e.target.name === 'key') return mostrarProveedor();
  if (e.target.id === 'ajuste-rango') f.ajuste.value = e.target.value;
  if (e.target.name === 'objetivo') f.ajuste.value = ''; // al cambiar de objetivo se vuelve a lo recomendado
  previewObjetivo();
});
// Comprobación propia (el formulario va con novalidate): el navegador bloqueaba el guardado sin avisar.
const OBLIGATORIOS = [['edad', 'tu edad', 14, 100], ['altura', 'tu altura en cm', 100, 250], ['peso', 'tu peso en kg', 30, 300], ['pasos', 'tu media de pasos diarios', 0, 60000]];
function datoQueFalta(f) {
  for (const [k, txt, min, max] of OBLIGATORIOS) {
    const v = f[k].value.trim(), n = num(v);
    if (!v) return [f[k], `Falta ${txt}`];
    if (!/^\d+([.,]\d+)?$/.test(v) || n < min || n > max) return [f[k], `Revisa ${txt}: entre ${fmt(min)} y ${fmt(max)}`];
  }
  return null;
}
$('#form-perfil').addEventListener('submit', (e) => {
  e.preventDefault();
  const falta = datoQueFalta(e.target);
  if (falta) {
    const [campo, aviso] = falta;
    toast(aviso);
    campo.closest('.fila').classList.add('error');
    campo.scrollIntoView({ block: 'center', behavior: 'smooth' });
    campo.focus({ preventScroll: true });
    return;
  }
  S.perfil = leerPerfil();
  const key = e.target.key.value.trim();
  key ? localStorage.setItem('ronis-key', key) : localStorage.removeItem('ronis-key');
  if (!guardar()) return;
  navigator.storage?.persist?.().catch(() => {}); // pide al navegador que no borre los datos de la app
  toast('Objetivo guardado ✓');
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
encogerFotos();
// ---------- Actualización automática ----------
// version.txt cambia en cada publicación. Al volver a la app (iOS no la recarga al retomarla), si hay otra versión se recarga sola.
const leerVersion = () => fetch('version.txt', { cache: 'no-store' }).then((r) => (r.ok ? r.text() : null)).then((t) => t?.trim() || null).catch(() => null);
let versionActual = null;
leerVersion().then((v) => { versionActual = v; });
async function comprobarVersion() {
  const nueva = await leerVersion();
  if (!nueva || !versionActual || nueva === versionActual) return;
  // No cortar lo que estés haciendo: con una hoja abierta o escribiendo se intenta la próxima vez.
  if ($('dialog[open]') || !$('#cargando').hidden || document.activeElement?.matches('input, select, textarea')) return;
  sessionStorage.setItem('ronis-actualizada', '1');
  location.reload();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') comprobarVersion(); });
setInterval(comprobarVersion, 30 * 60 * 1000);
if (sessionStorage.getItem('ronis-actualizada')) {
  sessionStorage.removeItem('ronis-actualizada');
  setTimeout(() => toast('✨ App actualizada a la última versión'), 800);
}

// Enlace de alimentos compartidos (#importar=…): se quita de la dirección y se ofrece añadirlos.
const enlaceRecibido = location.hash.match(/^#importar=(.+)/)?.[1];
if (enlaceRecibido) history.replaceState(null, '', '#nevera');
const inicial = location.hash.slice(1);
if (!S.perfil) { ir('perfil'); setTimeout(() => toast('¡Hola! Soy Ronis 👋 Cuéntame un poco de ti'), 500); }
else if (S.perfil.pasos == null) { ir('perfil'); setTimeout(() => toast('Añade tu media de pasos diarios para ajustar tus calorías'), 500); }
else ir(['hoy', 'nevera', 'recetas', 'progreso', 'perfil'].includes(inicial) ? inicial : 'hoy');
if (enlaceRecibido) {
  const lista = decodificarAlimentos(enlaceRecibido);
  lista ? mostrarRecibidos(lista) : setTimeout(() => toast('El enlace de alimentos no es válido'), 600);
}
iniciarNube();

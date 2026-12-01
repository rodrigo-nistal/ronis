// Llamadas a la IA directamente desde el navegador con la API key del usuario: Claude (sk-ant-…) o Gemini gratis (AIza…).
// shortcut: la key vive en este dispositivo; si la app la usan otras personas, mover estas llamadas a un servidor.
const SDK = 'https://esm.sh/@anthropic-ai/sdk@1.8.0';
const MODEL = 'claude-opus-5-5';
// Probado con una clave gratuita (nov. 2026): 3.5-flash-lite responde en ~1 s; 3.6-flash en ~18 s; 3.8-flash se cuelga.
const GEMINI_MODELOS = ['gemini-3.5-flash-lite', 'gemini-3.6-flash'];
const GEMINI_ESPERA = 45000; // ms; Safari corta la conexión hacia los 60 s con «Load failed»

// Las claves de Claude empiezan por «sk-ant-»; cualquier otra se trata como de Gemini (Google usa «AIza…» y también «AQ…»).
export const proveedor = (key = localStorage.getItem('ronis-key') || '') => (key.startsWith('sk-ant-') ? 'claude' : key ? 'gemini' : null);

const str = { type: 'string' };
const num = { type: 'number' };
const obj = (properties) => ({ type: 'object', additionalProperties: false, required: Object.keys(properties), properties });

const ALIMENTO = obj({ nombre: str, kcal: num, proteina: num, carbos: num, grasas: num, estimado: { type: 'boolean' }, unidad: { type: 'string', enum: ['g', 'ml'] } });
const COMPRA = obj({ alimentos: { type: 'array', items: obj({ nombre: str, emoji: str, motivo: str }) } });
const RECETAS = obj({
  recetas: {
    type: 'array',
    items: obj({
      nombre: str, emoji: str, minutos: num, kcal: num, proteina: num, carbos: num, grasas: num,
      ingredientes: { type: 'array', items: obj({ nombre: str, gramos: num, enNevera: { type: 'boolean' }, id: str }) },
      faltan: { type: 'array', items: str },
      especias: { type: 'array', items: str },
      pasos: { type: 'array', items: str },
    }),
  },
});

// El esquema de Gemini (generateContent) usa tipos en mayúsculas y no admite additionalProperties.
const aGemini = ({ additionalProperties, ...s }) => ({
  ...s,
  type: s.type.toUpperCase(),
  ...(s.properties && { properties: Object.fromEntries(Object.entries(s.properties).map(([k, v]) => [k, aGemini(v)])) }),
  ...(s.items && { items: aGemini(s.items) }),
});

async function pedirGemini(content, schema, key) {
  const parts = content.map((b) => (b.type === 'image'
    ? { inline_data: { mime_type: b.source.media_type, data: b.source.data } }
    : { text: b.text }));
  const body = JSON.stringify({
    contents: [{ role: 'user', parts }],
    generationConfig: { responseMimeType: 'application/json', responseSchema: aGemini(schema) },
  });
  let ultimo;
  for (const modelo of GEMINI_MODELOS) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body,
        signal: AbortSignal.timeout(GEMINI_ESPERA),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(j.error?.message || `Error ${r.status}`), { status: r.status });
      const texto = j.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('');
      if (!texto) throw new Error('Gemini no ha devuelto respuesta. Prueba con otra foto.');
      return JSON.parse(texto);
    } catch (e) {
      ultimo = e;
      // Con la clave mal o sin cuota no sirve probar otro modelo; con caídas, cortes o esperas largas, sí.
      if ([400, 401, 403, 429].includes(e.status)) throw e;
    }
  }
  throw ultimo;
}

async function pedir(content, schema) {
  const apiKey = localStorage.getItem('ronis-key');
  if (!apiKey) throw new Error('Añade tu API key (Gemini gratis o Claude) en Perfil para usar la IA.');
  if (proveedor(apiKey) === 'gemini') return pedirGemini(content, schema, apiKey);
  const { default: Anthropic } = await import(SDK); // carga perezosa: la app funciona sin conexión salvo la IA
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  const r = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
    messages: [{ role: 'user', content }],
  });
  if (r.stop_reason === 'refusal') throw new Error('La IA no ha podido procesar esta petición.');
  if (r.stop_reason === 'max_tokens') throw new Error('La respuesta se cortó. Inténtalo de nuevo.');
  return JSON.parse(r.content.find((b) => b.type === 'text').text);
}

export function analizarFoto(base64, modo) {
  const pista = { etiqueta: 'El usuario dice que es una etiqueta nutricional.', producto: 'El usuario dice que es una foto del producto o alimento.' }[modo] || '';
  return pedir([
    { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: base64 } },
    { type: 'text', text: `${pista}
Si la foto muestra una tabla de información nutricional legible, copia los valores por 100 g (si solo vienen por ración, conviértelos a 100 g) y pon estimado=false.
Si es un producto o alimento sin tabla legible, identifícalo y estima sus valores típicos por 100 g en crudo, con estimado=true.
nombre: nombre corto y claro en español (por ejemplo "Pechuga de pollo", "Yogur griego natural").
kcal en kcal; proteina, carbos y grasas en gramos.
unidad: "ml" si es un líquido o la etiqueta da los valores por 100 ml (leche, bebidas, aceites, salsas líquidas…); entonces los valores son por 100 ml. Si no, "g".` },
  ], ALIMENTO);
}

// r: kcal y macros objetivo. manual = los ha elegido el usuario (0 = sin preferencia); si no, es lo que le falta hoy.
// obligatorios: nombres de alimentos que las 3 recetas tienen que llevar sí o sí.
// sabor: 'dulce', 'salado' o '' (da igual).
export function sugerirRecetas(nevera, r, manual = false, obligatorios = [], sabor = '') {
  const tipo = { dulce: 'DULCES (desayunos, tortitas, porridge, yogur o requesón con fruta, bizcochos o postres fit…)', salado: 'SALADAS (platos principales, cenas, bowls, tostadas saladas…)' }[sabor];
  const lista = nevera.map((a) => `- id=${a.id} | ${a.nombre} | por 100 ${a.unidad === 'ml' ? 'ml' : 'g'}: ${a.kcal} kcal, P ${a.proteina} g, C ${a.carbos} g, G ${a.grasas} g`).join('\n');
  const pide = [r.kcal && `${r.kcal} kcal`, r.proteina && `${r.proteina} g de proteína`, r.carbos && `${r.carbos} g de carbohidratos`, r.grasas && `${r.grasas} g de grasa`]
    .filter(Boolean).join(', ');
  const margen = manual
    ? `Quiere recetas para una comida con unos ${pide}. Ajusta los gramos para acercarte lo más posible a esos valores; lo que no indica, decídelo tú con sentido.`
    : r.kcal > 0
      ? `Le faltan hoy ${pide}. Cada receta es una sola comida que debe completar lo que le falta: acércate lo más posible a esos valores sin pasarte, empezando por la proteína.`
      : 'Ya ha cubierto sus calorías de hoy: propone opciones ligeras y ricas en proteína.';
  return pedir([{ type: 'text', text: `Eres el chef de la app de nutrición Ronis. Propón 3 recetas en español usando sobre todo estos alimentos de la nevera del usuario:
${lista}

${margen}

Reglas:
- En ingredientes, los de la nevera llevan enNevera=true y su id exacto; los demás enNevera=false e id "".
${obligatorios.length ? `- OBLIGATORIO: las 3 recetas tienen que llevar sí o sí ${obligatorios.join(', ')}, en una cantidad que se note en el plato.\n` : ''}${tipo ? `- Las 3 recetas tienen que ser ${tipo}.\n` : ''}- Las 3 recetas tienen que ser claramente distintas entre sí: distinto tipo de plato (por ejemplo bowl, horno o guiso, wrap o tostada, salteado, crema, postre…), distinta forma de cocinar y distinto ingrediente principal${obligatorios.length ? ' (aparte de los obligatorios)' : ''}. Nada de tres versiones del mismo plato.
- Puedes proponer recetas a las que falten como mucho 2 ingredientes que no estén en la nevera; ponlos en faltan.
- Sal, especias, hierbas y condimentos secos no cuentan como ingredientes: van en especias y nunca en faltan.
- El objetivo del usuario es conservar o ganar masa muscular: prioriza recetas con buena cantidad de proteína.
- kcal y macros son de la receta completa, calculados con los valores dados (incluye el aceite si lo usas).
- emoji: un único emoji que represente el plato. pasos: cortos y claros. minutos: tiempo total.` }], RECETAS);
}

// 5 alimentos que no tiene y que combinan con su nevera para hacer recetas mejores y más variadas.
export function recomendarCompra(nevera, objetivo) {
  const lista = nevera.map((a) => `- ${a.nombre}`).join('\n') || '(vacía)';
  const meta = { deficit: 'perder grasa conservando músculo', mantener: 'mantener peso ganando algo de músculo', superavit: 'ganar músculo' }[objetivo] || 'comer mejor';
  return pedir([{ type: 'text', text: `Eres el nutricionista de la app Ronis. El usuario quiere ${meta} y tiene esto en la nevera:
${lista}

Recomiéndale 5 alimentos que NO tenga y que combinen bien con los que ya tiene para hacer recetas más completas, ricas y variadas.
- Prioriza los que aporten proteína o le den variedad (verdura, fruta, un hidrato de calidad, algo para dar sabor).
- Alimentos normales de supermercado español; nada de especias ni condimentos secos.
- nombre: corto (por ejemplo "Huevos", "Espinacas", "Queso fresco batido"). emoji: uno solo.
- motivo: una frase corta en español diciendo con qué de su nevera combina y qué aporta.` }], COMPRA);
}

export function mensajeError(e) {
  if (!navigator.onLine) return 'Sin conexión: la IA necesita internet.';
  // Gemini responde 400 con «API key not valid» en vez de 401.
  if (e?.status === 401 || e?.status === 403 || (e?.status === 400 && /api key/i.test(e.message))) return 'La API key no es válida. Revísala en Perfil.';
  if (e?.status === 429) return proveedor() === 'gemini'
    ? 'Has llegado al límite gratuito de Gemini. Espera un poco o prueba mañana.'
    : 'Demasiadas peticiones seguidas. Espera un momento.';
  if (e?.status >= 500) return 'El servicio de IA está saturado. Prueba en un rato.';
  if (e?.name === 'TimeoutError') return 'La IA está tardando demasiado. Prueba otra vez en un momento.';
  if (e instanceof TypeError) return 'No se pudo conectar con la IA. Prueba otra vez en un momento.'; // «Load failed» de Safari
  return e?.message || 'Algo ha fallado.';
}

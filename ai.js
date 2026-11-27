// Llamadas a la IA directamente desde el navegador con la API key del usuario: Claude (sk-ant-…) o Gemini gratis (AIza…).
// shortcut: la key vive en este dispositivo; si la app la usan otras personas, mover estas llamadas a un servidor.
const SDK = 'https://esm.sh/@anthropic-ai/sdk@1.8.0';
const MODEL = 'claude-opus-5-5';
const GEMINI_MODEL = 'gemini-3.8-flash'; // estable, gratuito y con entrada de imagen (noviembre 2026)

// Las claves de Claude empiezan por «sk-ant-»; cualquier otra se trata como de Gemini (Google usa «AIza…» y también «AQ…»).
export const proveedor = (key = localStorage.getItem('ronis-key') || '') => (key.startsWith('sk-ant-') ? 'claude' : key ? 'gemini' : null);

const str = { type: 'string' };
const num = { type: 'number' };
const obj = (properties) => ({ type: 'object', additionalProperties: false, required: Object.keys(properties), properties });

const ALIMENTO = obj({ nombre: str, kcal: num, proteina: num, carbos: num, grasas: num, estimado: { type: 'boolean' } });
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
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: aGemini(schema) },
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error?.message || `Error ${r.status}`), { status: r.status });
  const texto = j.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('');
  if (!texto) throw new Error('Gemini no ha devuelto respuesta. Prueba con otra foto.');
  return JSON.parse(texto);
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
kcal en kcal; proteina, carbos y grasas en gramos.` },
  ], ALIMENTO);
}

export function sugerirRecetas(nevera, r) {
  const lista = nevera.map((a) => `- id=${a.id} | ${a.nombre} | por 100 g: ${a.kcal} kcal, P ${a.proteina} g, C ${a.carbos} g, G ${a.grasas} g`).join('\n');
  const margen = r.kcal > 0
    ? `Le quedan hoy ${r.kcal} kcal, ${r.proteina} g de proteína, ${r.carbos} g de carbohidratos y ${r.grasas} g de grasa. Cada receta es una sola comida y debe caber en ese margen.`
    : 'Ya ha cubierto sus calorías de hoy: propone opciones ligeras y ricas en proteína.';
  return pedir([{ type: 'text', text: `Eres el chef de la app de nutrición Ronis. Propón 3 recetas en español usando sobre todo estos alimentos de la nevera del usuario:
${lista}

${margen}

Reglas:
- En ingredientes, los de la nevera llevan enNevera=true y su id exacto; los demás enNevera=false e id "".
- Puedes proponer recetas a las que falten como mucho 2 ingredientes que no estén en la nevera; ponlos en faltan.
- Sal, especias, hierbas y condimentos secos no cuentan como ingredientes: van en especias y nunca en faltan.
- El objetivo del usuario es conservar o ganar masa muscular: prioriza recetas con buena cantidad de proteína.
- kcal y macros son de la receta completa, calculados con los valores dados (incluye el aceite si lo usas).
- emoji: un único emoji que represente el plato. pasos: cortos y claros. minutos: tiempo total.` }], RECETAS);
}

export function mensajeError(e) {
  if (!navigator.onLine) return 'Sin conexión: la IA necesita internet.';
  // Gemini responde 400 con «API key not valid» en vez de 401.
  if (e?.status === 401 || e?.status === 403 || (e?.status === 400 && /api key/i.test(e.message))) return 'La API key no es válida. Revísala en Perfil.';
  if (e?.status === 429) return proveedor() === 'gemini'
    ? 'Has llegado al límite gratuito de Gemini. Espera un poco o prueba mañana.'
    : 'Demasiadas peticiones seguidas. Espera un momento.';
  if (e?.status >= 500) return 'El servicio de IA está saturado. Prueba en un rato.';
  return e?.message || 'Algo ha fallado.';
}

// Ronis, la mascota, en SVG para poder animar ojos, corbata y cuerpo por separado.
const ojo = (cx, px, py) => `<g class="ojo"><ellipse cx="${cx}" cy="96" rx="32" ry="28" fill="#fff" stroke="#000" stroke-width="4"/>
  <g class="mirada"><g class="pupilas"><circle cx="${px}" cy="${py}" r="5.5"/></g></g></g>`;

const CUERPO = `<g class="cuerpo">
  <path d="M70 146C64 180 64 205 68 224H132C136 205 136 180 128 146Z" fill="#26262a" stroke="#000" stroke-width="4" stroke-linejoin="round"/>
  <path d="M67 214C65 232 68 244 80 245C92 246 95 238 97 231C99 226 102 226 104 231C106 238 109 246 121 245C132 244 135 232 133 214Z" fill="#9b8b5f" stroke="#000" stroke-width="4" stroke-linejoin="round"/>
  <path d="M88 148L100 168L112 148" fill="#fff" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/>
  <path class="corbata" d="M95 150H105L107 160L110 188L100 202L90 188L93 160Z" fill="#e8141b" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/>
</g>`;

// Cinta métrica animada alrededor de una parte del cuerpo (y = altura en el dibujo, rx = ancho).
export const cinta = (y, rx) => `<ellipse class="cinta" cx="100" cy="${y}" rx="${rx}" ry="${Math.round(rx / 4.5)}"/>`;

// extra: SVG que se dibuja encima de la mascota (por ejemplo, la cinta).
export const mascota = (soloCabeza = false, extra = '') => `<svg class="mascota" viewBox="${soloCabeza ? '30 4 140 150' : '0 0 200 250'}" aria-hidden="true"><g class="todo">
${soloCabeza ? '' : CUERPO}
<g class="cabeza">
  <path d="M44 84C38 52 50 28 60 10C72 26 80 40 86 50C95 46 105 46 114 50C120 40 128 26 140 10C150 28 162 52 156 84C162 122 138 152 100 152C62 152 38 122 44 84Z" fill="#fff" stroke="#000" stroke-width="4" stroke-linejoin="round"/>
  ${ojo(66, 71, 95)}${ojo(134, 129, 92)}
  <path d="M84 127q-5 4 2 7M88 132L112 131M116 126q5 4 -2 7M50 124l12-1M138 123l12 1" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round"/>
  <path class="sudor" d="M160 58q7 11 0 15q-7-4 0-15z" fill="#7cc6ff" stroke="#000" stroke-width="2"/>
</g>${extra}</g></svg>`;

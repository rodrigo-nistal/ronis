# Ronis — contexto para Claude

PWA en español para contar calorías y macros **priorizando conservar o ganar masa muscular**. Mascota: Ronis, un gato blanco con traje negro y corbata roja (dibujado en SVG en `mascota.js`, animado con CSS). Diseño: tema oscuro, acento verde lima `#c8f550`, tarjetas redondeadas, estilo iOS.

Publicada en https://rodrigo-nistal.github.io/ronis/ (GitHub Pages desde `main`, raíz). Cada `git push` a `main` la actualiza en ~1 min.

## Stack y archivos
Sin build ni dependencias: HTML + CSS + JS (módulos ES) servidos tal cual.
- `index.html` — las 5 vistas (`#hoy`, `#nevera`, `#recetas`, `#progreso` — historial diario, progreso real y estimado —, `#perfil`), barra de pestañas y `<dialog class="hoja">` (registro, alimento, entreno, guía de grasa).
- `app.js` — estado, render de vistas, diálogos y eventos (delegados en `document` por `data-*`).
- `calc.js` — **toda la lógica numérica, pura y probada** (`calc.test.js`, `node --test`).
- `ai.js` — IA desde el navegador con la API key del usuario; el proveedor se detecta por la clave: `sk-ant-…` → Claude, cualquier otra (`AIza…`, `AQ…`) → Gemini (REST `generateContent`, gratis; prueba `gemini-3.5-flash-lite` y de reserva `gemini-3.6-flash`, 45 s cada uno; `gemini-3.8-flash` se colgaba con la clave gratuita), `sk-ant-…` → Claude (`claude-opus-5-5`): lectura de etiquetas/fotos y recetas, con `output_config.format` JSON schema. SDK `@anthropic-ai/sdk@1.8.0` cargado perezosamente desde esm.sh.
- `nube.js` — cuenta (email + contraseña) y sincronización con Supabase (proyecto propio `glsizgalfcyeypaczaaj`, clave publishable en el código). Una fila por usuario en `public.datos` con todo `S` en `estado` (jsonb); RLS en `supabase.sql`. Gana la copia más reciente (`ronis-actualizado`); al entrar con datos en ambos lados se pregunta. La API key de Claude nunca se sube. Supabase-js `2.119.0` desde esm.sh.
- `mascota.js` — SVG de la mascota (`mascota(soloCabeza, extra)`) y `cinta(y, rx)`.
- `style.css` — tokens en `:root`, animaciones; respeta `prefers-reduced-motion`.
- `sw.js` — service worker red-primero; `manifest.webmanifest`, `icon.svg`.

## Datos
Todo en `localStorage['ronis']` (por dispositivo; sin backend). La API key va aparte en `localStorage['ronis-key']`.
`S = { perfil, nevera[], dias{fecha:[comidas]}, favoritas[], recetas[], entrenos[], hechos{fecha:[entrenos]}, pesos{fecha:kg}, medidas{fecha:{cuello,cintura,cadera,grasa,peso}} }`. Fechas `YYYY-MM-DD` locales. Los valores de alimentos son **por 100 g**, o por 100 ml si `unidad: 'ml'` (líquidos; se detecta con la IA y Open Food Facts).

## Modelo de cálculo (calc.js)
- Reposo: Katch-McArdle si hay `perfil.grasa`, si no Mifflin-St Jeor (o el valor que ponga el usuario).
- Gasto base = reposo × 1,1 + pasos (0,0005 kcal/paso/kg) + `perfil.correccion` (autoajuste).
- Entrenos: (MET − 1) × kg × h; se suman enteros el día que se marcan.
- Objetivo: déficit/superávit en kcal fijas (`perfil.ajuste`; si vacío, recomendado: déficit 5,5 kcal/kg máx 25 %, superávit +10 % máx 350).
- Macros: proteína 2,2 / 2,0 / 1,8 g/kg (déficit/mantener/superávit), grasa ≥ 0,8 g/kg o 25 %, resto carbohidratos.
- Proyección mensual de músculo/grasa: depende del ritmo, experiencia y días de gimnasio (`estimulo`: 0, 0,5, 0,85, 1 a partir de 3).
- Peso: tendencia EMA 10 %/día; `calibrar` estima el gasto real con ≥4 pesajes, ≥14 días y ≥10 días de comidas (corrección ±600).
- % de grasa: método Marina EE. UU.; rangos ACE.

## Convenciones
- Interfaz y textos en español, tono cercano; números con `fmt`/`dec` (coma decimal).
- Escapar todo texto dinámico con `esc()` antes de `innerHTML` (incluida la salida de la IA).
- Lógica nueva con números → en `calc.js` con su prueba en `calc.test.js`.
- Cambios mínimos y sin dependencias nuevas; nada de frameworks.
- Commits con identidad `rodrigo-nistal` y email noreply de GitHub (ya configurado en el repo).

## Comandos
```
npm start   # http://localhost:5173 (http-server)
npm test    # pruebas de calc.js
git push    # publica en GitHub Pages
```

## Cómo trabajar con el usuario
- El usuario (Rodrigo) pide cambios en español y sin tecnicismos; responde igual, claro y breve.
- Para cada cambio: edita → `npm test` → arranca la app (`.claude/launch.json`, puerto 5173) y compruébala en el navegador a tamaño móvil → enséñale el resultado.
- Al probar en el navegador, sus datos reales están en `localStorage`: haz copia antes y restáuralos al terminar; no los borres.
- **No publiques (git push) hasta que diga «publícalo»** o similar. Al publicar: **cambia `version.txt`** (fecha + número, p. ej. `2026-11-28.2`; la app la compara al volver a primer plano y se recarga sola) → commit en español → `git push` → espera a que GitHub Pages sirva el cambio. Ya no hace falta que borre y reinstale la app.
- Si en `Notas/` hay notas suyas de Obsidian con ideas o peticiones, léelas cuando te las mencione.

## Otras funciones
Compartir alimentos por enlace (`#importar=`, `codificarAlimentos`), copia de seguridad (exportar/importar JSON, validada), código de barras con Open Food Facts (`world.openfoodfacts.org/api/v2/product/{código}.json`), `cantidad` opcional por alimento que se descuenta al registrar y lista de la compra (`S.compra`). Los avisos (`toast`) son un `popover` para verse encima de las hojas.

## Pendiente / ideas
Foto del plato, nevera compartida en la nube. La IA con Gemini gratis funciona con clave real (probado por el usuario).

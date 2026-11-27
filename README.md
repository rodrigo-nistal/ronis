# Ronis

App web instalable (PWA) para contar calorías y macros priorizando la masa muscular:

- **Nevera**: escanea etiquetas o fotos de productos y la IA (Claude) lee o estima los valores por 100 g.
- **Registro diario** con preparación, aceite añadido y comidas favoritas.
- **Objetivo** con pasos diarios, entrenamientos que marcas el día que los haces y déficit/superávit en kcal.
- **Progreso**: estimación mes a mes de músculo y grasa, registro de peso con tendencia y autoajuste al gasto real.
- **Recetas con IA** con lo que tienes en la nevera y las kcal que te quedan.

Todo se guarda en el navegador de cada dispositivo. La API key de Anthropic se introduce en Perfil y no sale del dispositivo salvo para llamar a la API.

## Desarrollo

```
npm start   # servidor local en http://localhost:5173
npm test    # pruebas de los cálculos
```

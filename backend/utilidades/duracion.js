/**
 * Duracion de un tour en el idioma de la pagina.
 *
 * La duracion es un dato comun del tour (columna tours.duracion), no una
 * traduccion: el panel la escribe una sola vez y en espanol ("3 horas",
 * "1 hora", "2 h 30 min", "30 / 60 / 90 min", "3–4 h"). Sin esto, la web
 * en ingles y en japones mostraba "3 horas".
 *
 * Aqui solo se traducen las unidades; los numeros y lo que no se reconozca
 * se dejan tal cual, asi que un texto libre nunca se rompe, como mucho se
 * queda en espanol. Se aplica en las lecturas publicas de modeloTour; el
 * panel sigue viendo y guardando el texto original.
 */

const NUMERO = String.raw`(\d+(?:[.,]\d+)?)`;

const REGLAS = {
  en: [
    [/\bd[ií]a completo\b/gi, () => 'Full day'],
    [/\bmedio d[ií]a\b/gi, () => 'Half day'],
    [new RegExp(`${NUMERO}\\s*horas?\\b`, 'gi'), (_, n) => `${n} ${n === '1' ? 'hour' : 'hours'}`],
    [/\bhoras?\b/gi, (coincidencia) => (/s$/i.test(coincidencia) ? 'hours' : 'hour')],
    [/\bminutos?\b/gi, () => 'min'],
  ],
  ja: [
    [/\bd[ií]a completo\b/gi, () => '終日'],
    [/\bmedio d[ií]a\b/gi, () => '半日'],
    [new RegExp(`${NUMERO}\\s*h\\s*(\\d+)\\s*min(?:utos?)?\\b`, 'gi'), (_, h, m) => `${h}時間${m}分`],
    [/\s*\b(?:horas?|h)\b/gi, () => '時間'],
    [/\s*\bmin(?:utos?)?\b/gi, () => '分'],
  ],
};

export function traducirDuracion(texto, idioma = 'es') {
  const reglas = REGLAS[idioma];
  if (!reglas || !texto) return texto || '';

  return reglas.reduce((resultado, [patron, reemplazo]) => resultado.replace(patron, reemplazo), String(texto));
}

/** Devuelve el tour con la duracion en su idioma (sin modificar el original). */
export function conDuracionTraducida(tour, idioma) {
  if (!tour || !tour.duracion || !REGLAS[idioma]) return tour;
  return { ...tour, duracion: traducirDuracion(tour.duracion, idioma) };
}

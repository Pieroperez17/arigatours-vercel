/**
 * Plantilla de la web de React (frontend/dist/index.html) con el <head> y el
 * contenido de una pagina concreta ya puestos.
 *
 * Asi una direccion como /tour/tour-kamakura llega con su titulo, su
 * descripcion, sus datos estructurados y el texto del tour dentro de
 * <div id="raiz">, que es lo que leen Google y los asistentes de IA sin
 * ejecutar JavaScript. Despues el navegador carga la app y React pinta la
 * pagina de siempre encima (createRoot sustituye lo que hubiera en #raiz).
 *
 * vercel.json incluye el archivo en la funcion (functions → includeFiles).
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const CANDIDATOS = [
  join(process.cwd(), 'frontend', 'dist', 'index.html'),
  fileURLToPath(new URL('../../frontend/dist/index.html', import.meta.url)),
];

let enMemoria = null;

/** Lee la plantilla una vez por instancia. Devuelve null si no existe. */
export function leerPlantilla() {
  if (enMemoria) return enMemoria;

  for (const ruta of CANDIDATOS) {
    try {
      enMemoria = readFileSync(ruta, 'utf8');
      return enMemoria;
    } catch {
      // se prueba la siguiente
    }
  }

  return null;
}

/**
 * Pone en la plantilla el idioma, el titulo, la descripcion, las etiquetas
 * extra del <head> y el contenido de #raiz. Si la plantilla no tiene la
 * forma esperada lanza un error: mejor eso que servir una pagina a medias.
 */
export function inyectar(plantilla, { idioma = 'es', titulo, descripcion, head = '', contenido = '' }) {
  if (!/<title>[\s\S]*?<\/title>/.test(plantilla) || !plantilla.includes('<div id="raiz"></div>')) {
    throw new Error('frontend/dist/index.html no tiene la forma esperada.');
  }

  return plantilla
    .replace(/<html lang="[^"]*">/, `<html lang="${idioma}">`)
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${titulo}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/?>/, () => `<meta name="description" content="${descripcion}" />`)
    .replace('</head>', () => `${head}\n  </head>`)
    .replace('<div id="raiz"></div>', () => `<div id="raiz">${contenido}</div>`);
}

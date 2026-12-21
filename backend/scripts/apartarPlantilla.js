/**
 * Paso final del build: frontend/dist/index.html → frontend/dist/app.html.
 *
 * Vercel sirve los archivos estaticos antes de aplicar los rewrites. Mientras
 * existiera dist/index.html, la portada (/) se servia directamente desde ahi,
 * vacia, sin pasar por la funcion que mete el texto en el HTML. Sin ese
 * archivo, vercel.json puede mandar / a la API como el resto de paginas.
 *
 * La app sigue siendo la misma: el resto de rutas se reescriben a /app.html
 * y la funcion la usa de plantilla (utilidades/plantillaApp.js).
 */

import { existsSync, renameSync } from 'fs';
import { join } from 'path';

const carpeta = join(process.cwd(), 'frontend', 'dist');
const origen = join(carpeta, 'index.html');
const destino = join(carpeta, 'app.html');

if (!existsSync(origen)) {
  console.error('[apartar-plantilla] No existe frontend/dist/index.html: ¿fallo el build de Vite?');
  process.exit(1);
}

renameSync(origen, destino);
console.log('[apartar-plantilla] frontend/dist/index.html → frontend/dist/app.html');

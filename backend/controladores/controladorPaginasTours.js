/**
 * Paginas publicas de tours con el texto ya en el HTML:
 *
 *   GET /tour/:id, /en/tour/:id, /ja/tour/:id → la ficha de un tour
 *   GET /tours, /experiencias, /quienes-somos… → titulo, descripcion y, en
 *                                                 los catalogos, la lista
 *                                                 de tours con enlace
 *   GET /                                       → la portada: presentacion,
 *                                                 tours por ciudad y preguntas
 *   GET /sitemap-tours.xml                     → cada tour en cada idioma
 *
 * vercel.json reescribe esas direcciones hacia la API. Devuelven el
 * index.html de la web con el <head> y el contenido de la pagina puestos;
 * despues React pinta la pagina de siempre. Si algo falla se entrega el
 * index.html tal cual, para que la web nunca se caiga por esto.
 */

import * as Tour from '../modelos/modeloTour.js';
import { leerPlantilla, inyectar } from '../utilidades/plantillaApp.js';
import {
  partesTour, partesTourNoEncontrado, partesListado, partesPortada, xmlSitemapTours, rutaTour, LISTADOS,
} from '../utilidades/paginaTour.js';

const CACHE_CDN = 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400';

function enviarHtml(respuesta, html, { estado = 200, cache = CACHE_CDN } = {}) {
  // Igual que en el blog: la CSP de helmet esta pensada para JSON y
  // bloquearia la etiqueta de Google Ads, las fuentes y la propia app.
  respuesta.removeHeader('Content-Security-Policy');
  respuesta.set('Cache-Control', cache);
  respuesta.type('html');
  return respuesta.status(estado).send(html);
}

/** Si algo falla, la web de siempre: React pinta la pagina en el navegador. */
function servirSinContenido(respuesta, siguiente, error) {
  console.error('[paginas-tours] Se sirve app.html sin contenido:', error?.message || error);
  const plantilla = leerPlantilla();
  if (!plantilla) return siguiente(error);
  return enviarHtml(respuesta, plantilla, { cache: 'no-store' });
}

export async function paginaTour(peticion, respuesta, siguiente) {
  const idioma = peticion.params.idioma || 'es';

  try {
    const plantilla = leerPlantilla();
    if (!plantilla) throw new Error('No se encontro frontend/dist/app.html');

    const tour = await Tour.buscarPorId(peticion.params.id, idioma);

    if (!tour || !tour.activo) {
      return enviarHtml(respuesta, inyectar(plantilla, partesTourNoEncontrado(idioma)), {
        estado: 404,
        cache: 'public, max-age=0, s-maxage=60',
      });
    }

    const idiomas = await Tour.idiomasDisponibles(tour.id);

    // Sin traduccion a este idioma: a la version que si existe.
    if (idiomas.length > 0 && !idiomas.includes(idioma)) {
      const destino = idiomas.includes('es') ? 'es' : idiomas[0];
      respuesta.set('Cache-Control', 'public, max-age=0, s-maxage=300');
      return respuesta.redirect(302, rutaTour(tour.id, destino));
    }

    return enviarHtml(respuesta, inyectar(plantilla, partesTour(tour, idioma, idiomas.length ? idiomas : [idioma])));
  } catch (error) {
    return servirSinContenido(respuesta, siguiente, error);
  }
}

export async function paginaListado(peticion, respuesta, siguiente) {
  try {
    const plantilla = leerPlantilla();
    if (!plantilla) throw new Error('No se encontro frontend/dist/app.html');

    const ruta = peticion.path.replace(/\/+$/, '') || '/';
    let tours = [];

    if (LISTADOS[ruta]) {
      try {
        tours = await Tour.listar({ idioma: 'es' });
      } catch (error) {
        // Sin base de datos la pagina sale igual, solo sin la lista.
        console.error('[paginas-tours] No se pudo leer la lista de tours:', error.message);
      }
    }

    const partes = partesListado(ruta, tours);
    if (!partes) return enviarHtml(respuesta, plantilla);

    return enviarHtml(respuesta, inyectar(plantilla, partes));
  } catch (error) {
    return servirSinContenido(respuesta, siguiente, error);
  }
}

export async function paginaPortada(_peticion, respuesta, siguiente) {
  try {
    const plantilla = leerPlantilla();
    if (!plantilla) throw new Error('No se encontro frontend/dist/app.html');

    let tours = [];
    try {
      tours = await Tour.listar({ idioma: 'es' });
    } catch (error) {
      // Sin base de datos la portada sale igual, solo sin la lista de tours.
      console.error('[paginas-tours] No se pudo leer la lista de tours:', error.message);
    }

    return enviarHtml(respuesta, inyectar(plantilla, partesPortada(tours)));
  } catch (error) {
    return servirSinContenido(respuesta, siguiente, error);
  }
}

export async function sitemapTours(_peticion, respuesta, siguiente) {
  try {
    const tours = await Tour.listarParaSitemap();
    respuesta.set('Cache-Control', CACHE_CDN);
    respuesta.type('application/xml');
    return respuesta.send(xmlSitemapTours(tours));
  } catch (error) {
    return siguiente(error);
  }
}

/**
 * Paginas publicas del blog con el texto ya en el HTML:
 *
 *   GET /blog/:id           → el articulo en su propia direccion
 *   GET /sitemap-blog.xml   → todos los articulos publicados, para Google
 *
 * vercel.json reescribe esas dos direcciones hacia la API, igual que /api.
 * Leen la misma tabla que gestiona el panel: un articulo nuevo o editado
 * aparece aqui sin publicar la web de nuevo (el CDN lo guarda 5 minutos).
 */

import * as modeloBlog from '../modelos/modeloBlog.js';
import { htmlArticulo, htmlNoEncontrado, xmlSitemapBlog } from '../utilidades/paginaArticulo.js';

const CACHE_CDN = 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400';

/*
 * helmet pone una Content-Security-Policy pensada para respuestas JSON, que
 * aqui bloquearia la etiqueta de Google Ads y las fuentes. Estas paginas son
 * como el index.html de la web, que se sirve sin esa cabecera.
 */
function prepararHtml(respuesta) {
  respuesta.removeHeader('Content-Security-Policy');
  respuesta.type('html');
}

export async function paginaArticulo(peticion, respuesta, siguiente) {
  try {
    const articulo = await modeloBlog.buscarPorId(peticion.params.id);
    prepararHtml(respuesta);

    if (!articulo || !articulo.publicado) {
      respuesta.set('Cache-Control', 'public, max-age=0, s-maxage=60');
      return respuesta.status(404).send(htmlNoEncontrado());
    }

    respuesta.set('Cache-Control', CACHE_CDN);
    return respuesta.send(htmlArticulo(articulo));
  } catch (error) {
    return siguiente(error);
  }
}

export async function sitemapBlog(_peticion, respuesta, siguiente) {
  try {
    const articulos = await modeloBlog.listar({ soloPublicados: true });
    respuesta.set('Cache-Control', CACHE_CDN);
    respuesta.type('application/xml');
    return respuesta.send(xmlSitemapBlog(articulos));
  } catch (error) {
    return siguiente(error);
  }
}

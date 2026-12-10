/**
 * Carga el catalogo de experiencias (talleres, gastronomia, anime, VIP...).
 *
 * Uso:  npm run sembrar:experiencias
 *
 * Las experiencias son tours con tipo "experiencia": se editan en el mismo
 * panel y salen en /experiencias, no en /tours ni en el mapa de la portada.
 *
 * Igual que sembrarSocios.js, este script no pisa nada: si una experiencia ya
 * existe (porque ya se cargo o se edito desde el panel) la deja como esta.
 * Las nuevas entran APAGADAS y sin foto, sin precio publico ("a consultar"):
 * desde el panel se les sube la foto y se activan una por una.
 */

import 'dotenv/config';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { pool } from '../configuracion/baseDatos.js';
import * as Tour from '../modelos/modeloTour.js';

const carpetaActual = path.dirname(fileURLToPath(import.meta.url));
const EXPERIENCIAS = JSON.parse(readFileSync(path.join(carpetaActual, 'datos', 'experiencias.json'), 'utf-8'));

// Van despues de los tours en el orden del panel.
const ORDEN_INICIAL = 1000;

const NOMBRES_CIUDAD = {
  tokio: { es: 'Tokio', en: 'Tokyo', ja: '東京' },
  kioto: { es: 'Kioto', en: 'Kyoto', ja: '京都' },
  osaka: { es: 'Osaka', en: 'Osaka', ja: '大阪' },
  kobe: { es: 'Kobe', en: 'Kobe', ja: '神戸' },
  nara: { es: 'Nara', en: 'Nara', ja: '奈良' },
};

/** La categoria se guarda en "tematica", que ya sirve de filtro en la web. */
const CATEGORIAS = {
  cultura: { es: 'Cultura y tradiciones', en: 'Culture & traditions', ja: '文化と伝統' },
  samurai: { es: 'Samuráis y artes marciales', en: 'Samurai & martial arts', ja: '侍と武道' },
  artesania: { es: 'Talleres de artesanía', en: 'Craft workshops', ja: '伝統工芸体験' },
  gastronomia: { es: 'Gastronomía', en: 'Food & drink', ja: 'グルメ' },
  naturaleza: { es: 'Naturaleza', en: 'Nature', ja: '自然' },
  anime: { es: 'Anime y cultura pop', en: 'Anime & pop culture', ja: 'アニメ・ポップカルチャー' },
  parques: { es: 'Parques temáticos', en: 'Theme parks', ja: 'テーマパーク' },
  vip: { es: 'Privadas y VIP', en: 'Private & VIP', ja: 'プライベート・VIP' },
  sakura: { es: 'Temporada de sakura', en: 'Cherry blossom season', ja: '桜シーズン' },
};

const PRECIO = { es: 'Precio a consultar', en: 'Price on request', ja: '料金はお問い合わせください' };

async function sembrar() {
  let creadas = 0;

  for (const [posicion, experiencia] of EXPERIENCIAS.entries()) {
    if (await Tour.existe(experiencia.id)) continue;

    const traducciones = {};
    for (const idioma of ['es', 'en', 'ja']) {
      traducciones[idioma] = {
        titulo: experiencia[idioma].titulo,
        descripcion: experiencia[idioma].descripcion,
        ciudad: NOMBRES_CIUDAD[experiencia.ciudad][idioma],
        tematica: CATEGORIAS[experiencia.tematica][idioma],
        precio: PRECIO[idioma],
        puntoEncuentro: '',
        incluye: [],
        noIncluye: [],
      };
    }

    await Tour.crear({
      id: experiencia.id,
      ciudadClave: experiencia.ciudad,
      tipo: 'experiencia',
      imagen: '',
      galeria: [],
      duracion: experiencia.duracion,
      fechasDisponibles: [],
      orden: ORDEN_INICIAL + posicion,
      activo: false,
      traducciones,
    });
    creadas += 1;
  }

  console.log(`[experiencias] Nuevas: ${creadas} · ya existian: ${EXPERIENCIAS.length - creadas}. Entran apagadas: activalas desde el panel cuando tengan foto.`);
}

sembrar()
  .catch((error) => {
    console.error('[experiencias] Error:', error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());

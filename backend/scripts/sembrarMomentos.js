/**
 * Siembra las fotos de la tira "Con nuestros viajeros" que hasta ahora
 * estaban fijas en PaginaQuienesSomos.jsx.
 *
 * Uso:  npm run sembrar:momentos
 *
 * Solo toca la tabla momentos y no pisa lo que ya exista: si la imagen esta
 * en la lista, la deja como este (con los textos que se hayan editado desde
 * el panel). Se puede repetir sin consecuencias.
 */

import 'dotenv/config';
import { pool } from '../configuracion/baseDatos.js';
import * as Momento from '../modelos/modeloMomento.js';

const MOMENTOS = [
  { imagen: '/recursos/quienes-grupo-torii.webp', lugar: 'Fushimi Inari', ciudadEs: 'Kioto', ciudadEn: 'Kyoto', ciudadJa: '京都',
    textoAlt: 'Viajeros de ArigaTours bajo el gran torii de Fushimi Inari, Kioto' },
  { imagen: '/recursos/quienes-grupo-nara.webp', lugar: 'Todai-ji', ciudadEs: 'Nara', ciudadEn: 'Nara', ciudadJa: '奈良',
    textoAlt: 'Viajeros con su guia de ArigaTours frente al templo Todai-ji, Nara' },
  { imagen: '/recursos/quienes-grupo-sannomiya.webp', lugar: 'Sankita Street', ciudadEs: 'Kobe', ciudadEn: 'Kobe', ciudadJa: '神戸',
    textoAlt: 'Grupo de viajeros de ArigaTours en Sankita Street, Kobe' },
  { imagen: '/recursos/quienes-familia-kuromon.webp', lugar: 'Kuromon', ciudadEs: 'Osaka', ciudadEn: 'Osaka', ciudadJa: '大阪',
    encuadre: '70% center',
    textoAlt: 'Guia de ArigaTours con una familia en el mercado Kuromon, Osaka' },
  { imagen: '/recursos/quienes-guia-kobe.webp', lugar: 'Kitano', ciudadEs: 'Kobe', ciudadEn: 'Kobe', ciudadJa: '神戸',
    textoAlt: 'Guia de ArigaTours ante las casas occidentales del barrio de Kitano, en Kobe' },
  { imagen: '/recursos/quienes-viajeras-kobe.webp', lugar: '', ciudadEs: 'Kobe', ciudadEn: 'Kobe', ciudadJa: '神戸',
    textoAlt: 'Guia de ArigaTours con dos viajeras en una esquina de Kobe' },
  { imagen: '/recursos/quienes-pareja-estacion.webp', lugar: 'Hankyu Sannomiya', ciudadEs: 'Kobe', ciudadEn: 'Kobe', ciudadJa: '神戸',
    textoAlt: 'Pareja de viajeros de ArigaTours en la estacion Hankyu Kobe-sannomiya' },
];

async function sembrar() {
  let creados = 0;

  for (const momento of MOMENTOS) {
    if (await Momento.existe(momento.imagen)) {
      console.log(`[momentos] ${momento.imagen}: ya esta, se deja como esta`);
      continue;
    }

    await Momento.crear(momento);
    console.log(`[momentos] ${momento.imagen}: añadido`);
    creados++;
  }

  console.log(`[momentos] Terminado. Nuevos: ${creados} de ${MOMENTOS.length}.`);
}

sembrar()
  .then(() => pool.end())
  .catch((error) => {
    console.error('[momentos] Fallo:', error.message);
    pool.end();
    process.exit(1);
  });

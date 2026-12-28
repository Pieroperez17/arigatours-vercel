/**
 * HTML de las paginas de cada tour (/tour/<id>, /en/tour/<id>,
 * /ja/tour/<id>), de las paginas de listado y del sitemap de tours.
 *
 * Funciones puras: reciben los datos tal como salen de la base y devuelven
 * texto. Las usa controladorPaginasTours.js.
 *
 * El contenido que se mete en #raiz es lo que leen Google y los asistentes
 * de IA sin ejecutar JavaScript. En cuanto carga la app, React lo sustituye
 * por la ficha de siempre (DetalleTour), asi que lo que ve el visitante es
 * el diseno de la web.
 */

import { DOMINIO, WHATSAPP, escapar, urlAbsoluta } from './paginaArticulo.js';
import { METADATOS } from '../../frontend/src/configuracion/metadatos.js';
import { TEXTOS as TEXTOS_WEB, PARRAFOS_QUIENES_SOMOS } from '../../frontend/src/traducciones/textos.js';
import { PARTNERS } from '../../frontend/src/datos/partners.js';

export const IDIOMAS_TOUR = ['es', 'en', 'ja'];

/** Direccion de un tour en un idioma: /tour/x, /en/tour/x, /ja/tour/x */
export function rutaTour(id, idioma = 'es') {
  const prefijo = idioma === 'es' ? '' : `/${idioma}`;
  return `${prefijo}/tour/${encodeURIComponent(id)}`;
}

export function urlTour(id, idioma = 'es') {
  return `${DOMINIO}${rutaTour(id, idioma)}`;
}

const TEXTOS = {
  es: {
    locale: 'es_ES',
    inicio: 'Inicio', tours: 'Tours', experiencias: 'Experiencias',
    privado: 'Tour privado', gratuito: 'Free walking tour', experiencia: 'Experiencia',
    duracion: 'Duración', precio: 'Precio', encuentro: 'Punto de encuentro',
    incluye: 'Incluye', noIncluye: 'No incluye',
    reservar: 'Reservar por WhatsApp', mensaje: 'Hola, me interesa el tour',
    volverTours: 'Ver todos los tours', volverExperiencias: 'Ver todas las experiencias',
    noEncontrado: 'No encontramos este tour', noEncontradoTexto: 'Puede que ya no esté disponible.',
  },
  en: {
    locale: 'en_US',
    inicio: 'Home', tours: 'Tours', experiencias: 'Experiences',
    privado: 'Private tour', gratuito: 'Free walking tour', experiencia: 'Experience',
    duracion: 'Duration', precio: 'Price', encuentro: 'Meeting point',
    incluye: 'Includes', noIncluye: 'Not included',
    reservar: 'Book on WhatsApp', mensaje: "Hi! I'm interested in the tour",
    volverTours: 'See all tours', volverExperiencias: 'See all experiences',
    noEncontrado: 'We could not find this tour', noEncontradoTexto: 'It may no longer be available.',
  },
  ja: {
    locale: 'ja_JP',
    inicio: 'ホーム', tours: 'ツアー', experiencias: '体験',
    privado: 'プライベートツアー', gratuito: 'フリーウォーキングツアー', experiencia: '体験',
    duracion: '所要時間', precio: '料金', encuentro: '集合場所',
    incluye: '含まれるもの', noIncluye: '含まれないもの',
    reservar: 'WhatsAppで予約', mensaje: 'こんにちは。こちらのツアーに興味があります',
    volverTours: 'ツアー一覧を見る', volverExperiencias: '体験一覧を見る',
    noEncontrado: 'ツアーが見つかりません', noEncontradoTexto: '現在は提供していない可能性があります。',
  },
};

const textos = (idioma) => TEXTOS[idioma] || TEXTOS.es;

/** Texto plano a partir del HTML sencillo que guarda el panel. */
export function textoPlano(html = '') {
  return String(html)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Corta en una palabra, sin pasar de "maximo" caracteres. */
export function recortar(texto, maximo = 158) {
  if (texto.length <= maximo) return texto;
  const corte = texto.slice(0, maximo - 1);
  const espacio = corte.lastIndexOf(' ');
  return `${(espacio > maximo * 0.6 ? corte.slice(0, espacio) : corte).replace(/[,.;:\s]+$/, '')}…`;
}

const jsonLd = (objeto) =>
  `<script type="application/ld+json" data-seo="pagina">${JSON.stringify(objeto).replace(/</g, '\\u003c')}</script>`;

const lista = (valor) => (Array.isArray(valor) ? valor.filter((v) => typeof v === 'string' && v.trim()) : []);

/** Estilo minimo del contenido previo: solo se ve un instante, hasta que carga la app. */
const ESTILO_PREVIO = `
<style>
  .previo{max-width:880px;margin:0 auto;padding:120px 24px 64px;line-height:1.75}
  .previo h1{font-size:clamp(30px,4vw,48px);line-height:1.15;margin:8px 0 20px}
  .previo img{width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}
  .previo dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 20px}
  .previo dt{font-weight:700}
  .previo ul{padding-left:1.2em}
  .previo nav ol{list-style:none;padding:0;display:flex;gap:8px;flex-wrap:wrap;font-size:14px}
</style>`;

function etiquetasComunes({ idioma, titulo, descripcion, url, imagen, tipoOg = 'website', alternas = [] }) {
  const t = textos(idioma);
  return [
    `<link rel="canonical" href="${escapar(url)}" />`,
    ...alternas.map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${escapar(a.href)}" />`),
    `<meta property="og:type" content="${tipoOg}" />`,
    `<meta property="og:site_name" content="ArigaTours" />`,
    `<meta property="og:locale" content="${t.locale}" />`,
    `<meta property="og:title" content="${escapar(titulo)}" />`,
    `<meta property="og:description" content="${escapar(descripcion)}" />`,
    `<meta property="og:url" content="${escapar(url)}" />`,
    imagen ? `<meta property="og:image" content="${escapar(imagen)}" />` : '',
    `<meta name="twitter:card" content="${imagen ? 'summary_large_image' : 'summary'}" />`,
  ].filter(Boolean).join('\n    ');
}

/**
 * Partes de la pagina de un tour para inyectar en la plantilla.
 * @param {object} tour     fila aplanada de modeloTour (en el idioma pedido)
 * @param {string} idioma   idioma de la pagina
 * @param {string[]} idiomas idiomas con traduccion (para hreflang)
 */
export function partesTour(tour, idioma, idiomas) {
  const t = textos(idioma);
  const url = urlTour(tour.id, idioma);
  const imagen = urlAbsoluta(tour.galeria?.[0] || tour.imagen);
  const titulo = `${tour.titulo} | ArigaTours`;
  const descripcionTexto = textoPlano(tour.descripcion);
  const descripcion = recortar(
    descripcionTexto || [tour.titulo, tour.ciudad, tour.duracion].filter(Boolean).join(' · ')
  );
  const esExperiencia = tour.tipo === 'experiencia';
  const listado = esExperiencia
    ? { ruta: '/experiencias', nombre: t.experiencias, volver: t.volverExperiencias }
    : { ruta: '/tours', nombre: t.tours, volver: t.volverTours };

  const alternas = idiomas.map((codigo) => ({ hreflang: codigo, href: urlTour(tour.id, codigo) }));
  if (idiomas.length > 1) {
    alternas.push({ hreflang: 'x-default', href: urlTour(tour.id, idiomas.includes('es') ? 'es' : idiomas[0]) });
  }

  const viaje = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: tour.titulo,
    description: recortar(descripcionTexto, 600) || descripcion,
    url,
    inLanguage: idioma,
    ...(imagen && { image: [imagen] }),
    ...(tour.ciudad && {
      itinerary: { '@type': 'Place', name: tour.ciudad, address: { '@type': 'PostalAddress', addressLocality: tour.ciudad, addressCountry: 'JP' } },
    }),
    ...(tour.tematica && { touristType: tour.tematica }),
    provider: { '@type': 'TravelAgency', name: 'ArigaTours', url: DOMINIO, telephone: '+81-70-3860-6139' },
  };

  const migas = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.inicio, item: `${DOMINIO}/` },
      { '@type': 'ListItem', position: 2, name: listado.nombre, item: `${DOMINIO}${listado.ruta}` },
      { '@type': 'ListItem', position: 3, name: tour.titulo, item: url },
    ],
  };

  const head = [
    etiquetasComunes({ idioma, titulo, descripcion, url, imagen, alternas }),
    jsonLd(viaje),
    jsonLd(migas),
    ESTILO_PREVIO,
  ].join('\n    ');

  const incluye = lista(tour.incluye);
  const noIncluye = lista(tour.noIncluye);
  const mensaje = `${t.mensaje} "${tour.titulo}"`;
  const tipo = t[tour.tipo] || t.privado;

  const datos = [
    tour.duracion && [t.duracion, tour.duracion],
    tour.precio && [t.precio, tour.precio],
    textoPlano(tour.puntoEncuentro) && [t.encuentro, textoPlano(tour.puntoEncuentro)],
  ].filter(Boolean);

  /*
   * La descripcion es el HTML que escribe la agencia en el panel, el mismo
   * que la ficha pinta con dangerouslySetInnerHTML. Por eso va tal cual.
   */
  const contenido = `
<article class="previo">
  <nav aria-label="breadcrumb"><ol>
    <li><a href="/">${escapar(t.inicio)}</a> ›</li>
    <li><a href="${listado.ruta}">${escapar(listado.nombre)}</a> ›</li>
    <li>${escapar(tour.titulo)}</li>
  </ol></nav>
  <p>${escapar([tour.ciudad, tipo].filter(Boolean).join(' · '))}</p>
  <h1>${escapar(tour.titulo)}</h1>
  ${imagen ? `<img src="${escapar(imagen)}" alt="${escapar(tour.titulo)}" width="1280" height="720" />` : ''}
  ${datos.length ? `<dl>${datos.map(([k, v]) => `<dt>${escapar(k)}</dt><dd>${escapar(v)}</dd>`).join('')}</dl>` : ''}
  <div>${tour.descripcion || ''}</div>
  ${incluye.length ? `<h2>${escapar(t.incluye)}</h2><ul>${incluye.map((x) => `<li>${escapar(x)}</li>`).join('')}</ul>` : ''}
  ${noIncluye.length ? `<h2>${escapar(t.noIncluye)}</h2><ul>${noIncluye.map((x) => `<li>${escapar(x)}</li>`).join('')}</ul>` : ''}
  <p><a href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}">${escapar(t.reservar)}</a></p>
  <p><a href="${listado.ruta}">← ${escapar(listado.volver)}</a></p>
</article>`;

  return { idioma, titulo: escapar(titulo), descripcion: escapar(descripcion), head, contenido };
}

/** Partes de la pagina 404 de un tour. */
export function partesTourNoEncontrado(idioma = 'es') {
  const t = textos(idioma);
  return {
    idioma,
    titulo: escapar(`${t.noEncontrado} | ArigaTours`),
    descripcion: escapar(t.noEncontradoTexto),
    head: `<meta name="robots" content="noindex" />\n    ${ESTILO_PREVIO}`,
    contenido: `
<article class="previo">
  <h1>${escapar(t.noEncontrado)}</h1>
  <p>${escapar(t.noEncontradoTexto)}</p>
  <p><a href="/tours">← ${escapar(t.volverTours)}</a></p>
</article>`,
  };
}

/** Que tours lista cada pagina de catalogo (igual que PaginaTours.jsx). */
export const LISTADOS = {
  '/tours': (tour) => tour.tipo !== 'experiencia',
  '/tours-privados': (tour) => tour.tipo === 'privado',
  '/free-walking-tours': (tour) => tour.tipo === 'gratuito',
  '/experiencias': (tour) => tour.tipo === 'experiencia',
};

/** Paginas fijas cuyo <head> se rellena en el servidor. */
export const PAGINAS_FIJAS = Object.keys(METADATOS).filter((ruta) => ruta !== '/');

/**
 * Partes de una pagina fija (catalogos, quienes somos, contacto, blog). Las
 * de catalogo llevan ademas la lista de sus tours con enlace a cada uno.
 * Estas direcciones no llevan idioma, asi que van en espanol.
 */
export function partesListado(ruta, tours = []) {
  const meta = METADATOS[ruta]?.es;
  if (!meta) return null;

  const url = `${DOMINIO}${ruta}`;
  const titulo = meta.titulo;
  const encabezado = titulo.replace(/\s*[|—]\s*ArigaTours\s*$/, '').replace(/^ArigaTours\s*—\s*/, '');
  const filtro = LISTADOS[ruta];
  const elegidos = filtro ? tours.filter(filtro) : [];

  const datos = [];
  const extra = contenidoPaginaFija(ruta, datos);
  if (elegidos.length) {
    datos.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: encabezado,
      itemListElement: elegidos.map((tour, posicion) => ({
        '@type': 'ListItem',
        position: posicion + 1,
        url: urlTour(tour.id),
        name: tour.titulo,
      })),
    });
  }

  const head = [
    etiquetasComunes({ idioma: 'es', titulo, descripcion: meta.descripcion, url }),
    ...datos.map(jsonLd),
    ESTILO_PREVIO,
  ].join('\n    ');

  const contenido = `
<section class="previo">
  <h1>${escapar(encabezado)}</h1>
  <p>${escapar(meta.descripcion)}</p>
  ${elegidos.length ? `<ul>${elegidos.map((tour) => `
    <li><a href="${rutaTour(tour.id)}">${escapar(tour.titulo)}</a>${
      [tour.ciudad, tour.duracion, tour.precio].filter(Boolean).length
        ? ` — ${escapar([tour.ciudad, tour.duracion, tour.precio].filter(Boolean).join(' · '))}`
        : ''
    }</li>`).join('')}
  </ul>` : ''}${extra}
</section>`;

  return { idioma: 'es', titulo: escapar(titulo), descripcion: escapar(meta.descripcion), head, contenido };
}

/**
 * Texto propio de algunas paginas fijas, el mismo que pinta React, para que
 * Google y los buscadores con IA lo lean sin ejecutar JavaScript. Añade a
 * `datos` sus datos estructurados.
 *   /quienes-somos        → el relato de PaginaQuienesSomos.jsx + AboutPage
 *   /preguntas-frecuentes → todas las preguntas + FAQPage
 */
function contenidoPaginaFija(ruta, datos) {
  const t = TEXTOS_WEB.es;
  const sinEnfasis = (texto = '') => String(texto).replace(/\*/g, '');

  if (ruta === '/quienes-somos') {
    const p = PARRAFOS_QUIENES_SOMOS.es || [];
    datos.push({
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: METADATOS[ruta].es.titulo,
      url: `${DOMINIO}${ruta}`,
      about: {
        '@type': 'TravelAgency',
        name: 'ArigaTours',
        legalName: 'Arigatours Co., Ltd.',
        url: `${DOMINIO}/`,
        telephone: '+81-70-3860-6139',
        knowsLanguage: ['es', 'en', 'pt', 'ja', 'zh'],
      },
    });
    const parrafo = (texto) => (texto ? `\n  <p>${escapar(texto)}</p>` : '');
    return `
  ${t.quienesSubtitulo ? `<p>${escapar(t.quienesSubtitulo)}</p>` : ''}${parrafo(p[0])}${parrafo(p[1])}
  <h2>${escapar(sinEnfasis(t.quienesSplitTitulo))}</h2>${parrafo(p[2])}${parrafo(p[3])}
  <h2>${escapar(sinEnfasis(t.quienesComoTitulo))}</h2>${parrafo(p[4])}${parrafo(p[5])}${parrafo(p[6])}${parrafo(p[7])}
  ${t.nosotrosIdiomas ? `<p>${escapar(t.nosotrosIdiomas)}</p>` : ''}
  <p><a href="/preguntas-frecuentes">Preguntas frecuentes</a> · <a href="/contacto">Contacto</a></p>`;
  }

  if (ruta === '/preguntas-frecuentes') {
    const preguntas = (t.preguntasFrecuentes || []).filter((p) => p?.pregunta && p?.respuesta);
    if (!preguntas.length) return '';
    datos.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: preguntas.map((p) => ({
        '@type': 'Question',
        name: p.pregunta,
        acceptedAnswer: { '@type': 'Answer', text: p.respuesta },
      })),
    });
    return `
  ${preguntas.map((p) => `<h2>${escapar(p.pregunta)}</h2>\n  <p>${escapar(p.respuesta)}</p>`).join('\n  ')}
  <p><a href="https://wa.me/${WHATSAPP}">${escapar(textos('es').reservar)}</a></p>`;
  }

  return '';
}

/** sitemap de los tours: una entrada por idioma, con sus alternativas. */
export function xmlSitemapTours(tours) {
  const entradas = [];

  for (const tour of tours) {
    const idiomas = (tour.idiomas || []).filter((codigo) => IDIOMAS_TOUR.includes(codigo));
    const fecha = tour.actualizadoEn ? `<lastmod>${new Date(tour.actualizadoEn).toISOString().slice(0, 10)}</lastmod>` : '';
    const alternas = idiomas.length > 1
      ? [
          ...idiomas.map((codigo) => `<xhtml:link rel="alternate" hreflang="${codigo}" href="${escapar(urlTour(tour.id, codigo))}"/>`),
          `<xhtml:link rel="alternate" hreflang="x-default" href="${escapar(urlTour(tour.id, idiomas.includes('es') ? 'es' : idiomas[0]))}"/>`,
        ].join('')
      : '';

    for (const codigo of idiomas) {
      entradas.push(`  <url><loc>${escapar(urlTour(tour.id, codigo))}</loc>${fecha}${alternas}</url>`);
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entradas.join('\n')}
</urlset>
`;
}

/**
 * Partes de la portada (/). Como el resto de paginas fijas va en espanol:
 * titulo y descripcion de metadatos.js, el texto de presentacion, los tours
 * agrupados por ciudad con enlace a cada uno, el bloque "Vivimos aqui" y las
 * preguntas frecuentes (con sus datos FAQPage), y los enlaces a las
 * secciones. Los textos salen de traducciones/textos.js, los mismos que
 * pinta PaginaInicio.jsx, para que lo que lee Google coincida con la web.
 */
export function partesPortada(tours = []) {
  const meta = METADATOS['/'].es;
  const t = TEXTOS_WEB.es;
  const parrafos = PARRAFOS_QUIENES_SOMOS.es || [];
  const sinEnfasis = (texto = '') => String(texto).replace(/\*/g, '');

  // Igual que PaginaInicio.jsx: la portada cuenta tours; las experiencias van aparte.
  const porCiudad = new Map();
  for (const tour of tours.filter((tour) => tour.tipo !== 'experiencia')) {
    const nombre = tour.ciudad || '';
    if (!porCiudad.has(nombre)) porCiudad.set(nombre, []);
    porCiudad.get(nombre).push(tour);
  }

  // Temporada sakura: las experiencias "exp-sakura-..." (ver TemporadaSakura.jsx).
  const sakura = tours.filter((tour) => tour.id?.startsWith('exp-sakura-'));

  const preguntas = (t.preguntasFrecuentes || []).filter((p) => p?.pregunta && p?.respuesta);

  // El FAQPage va solo en /preguntas-frecuentes; aqui las primeras y el enlace.
  const datos = [];

  const alternas = [{ hreflang: 'es', href: `${DOMINIO}/` }, { hreflang: 'x-default', href: `${DOMINIO}/` }];

  const head = [
    etiquetasComunes({
      idioma: 'es',
      titulo: meta.titulo,
      descripcion: meta.descripcion,
      url: `${DOMINIO}/`,
      imagen: `${DOMINIO}/recursos/logo-neko.webp`,
      alternas,
    }),
    ...datos.map(jsonLd),
    ESTILO_PREVIO,
  ].join('\n    ');

  const secciones = [
    ['/tours', 'Tours'],
    ['/tours-privados', 'Tours privados'],
    ['/free-walking-tours', 'Free walking tours'],
    ['/experiencias', 'Experiencias'],
    ['/blogs', 'Blog'],
    ['/quienes-somos', 'Quiénes somos'],
    ['/preguntas-frecuentes', 'Preguntas frecuentes'],
    ['/contacto', 'Contacto'],
  ];

  const contenido = `
<section class="previo">
  <h1>${escapar(meta.titulo.replace(/^ArigaTours\s*—\s*/, ''))}</h1>
  <p>${escapar(meta.descripcion)}</p>
  ${parrafos[0] ? `<p>${escapar(parrafos[0])}</p>` : ''}
  ${t.sakuraTitulo ? `<h2>${escapar(sinEnfasis(t.sakuraTitulo))}</h2>
  <p>${escapar(t.sakuraEntradilla || '')}. ${escapar(t.sakuraTexto || '')}</p>${sakura.length ? `
  <ul>${sakura.map((tour) => `<li><a href="${rutaTour(tour.id)}">${escapar(tour.titulo)}</a>${
      tour.duracion ? ` — ${escapar(tour.duracion)}` : ''
    }</li>`).join('')}</ul>` : ''}
  <p><a href="${escapar(t.sakuraEnlace || '/sakura-2027/es/')}">${escapar(t.sakuraGuia || 'Sakura 2027')}</a></p>` : ''}
  ${porCiudad.size ? `<h2>Tours por ciudad</h2>${[...porCiudad].map(([ciudad, lista]) => `
  <h3>${escapar(ciudad)}</h3>
  <ul>${lista.map((tour) => `<li><a href="${rutaTour(tour.id)}">${escapar(tour.titulo)}</a>${
      [tour.duracion, tour.precio].filter(Boolean).length
        ? ` — ${escapar([tour.duracion, tour.precio].filter(Boolean).join(' · '))}`
        : ''
    }</li>`).join('')}</ul>`).join('')}` : ''}
  ${t.nosotrosTexto ? `<h2>${escapar(sinEnfasis(t.nosotrosTitulo))}</h2><p>${escapar(t.nosotrosTexto)}</p>` : ''}
  ${PARTNERS.length ? `<h2>${escapar(sinEnfasis(t.partnersTitulo || 'Partners'))}</h2>
  <p>${escapar(t.partnersTexto || '')}</p>
  <ul>${PARTNERS.map((p) => `<li><a href="${escapar(p.url)}">${escapar(p.nombre)}</a> — ${escapar(p.tipo.es)}</li>`).join('')}</ul>` : ''}
  ${preguntas.length ? `<h2>${escapar(t.preguntasEntradilla || 'Preguntas frecuentes')}</h2>
  ${preguntas.slice(0, 5).map((p) => `<h3>${escapar(p.pregunta)}</h3><p>${escapar(p.respuesta)}</p>`).join('\n  ')}
  <p><a href="/preguntas-frecuentes">${escapar(t.preguntasVerTodas || 'Ver todas las preguntas')}</a></p>` : ''}
  <nav><ul>${secciones.map(([ruta, nombre]) => `<li><a href="${ruta}">${escapar(nombre)}</a></li>`).join('')}</ul></nav>
  <p><a href="https://wa.me/${WHATSAPP}">${escapar(textos('es').reservar)}</a></p>
</section>`;

  return { idioma: 'es', titulo: escapar(meta.titulo), descripcion: escapar(meta.descripcion), head, contenido };
}

/**
 * HTML completo de un articulo del blog, ya con el texto escrito.
 *
 * El blog de la app de React abre cada articulo en una ventana sobre /blogs
 * y el texto solo aparece al ejecutar JavaScript, asi que Google lo indexa
 * mal y los asistentes de IA no lo leen. Estas paginas sirven el mismo
 * articulo en su propia direccion (/blog/<id>) con el texto en el HTML,
 * titulo y descripcion propios y datos estructurados de articulo.
 *
 * Son funciones puras: reciben el articulo tal como sale de la base de datos
 * y devuelven texto. La ruta que las usa esta en controladorPaginasBlog.js.
 */

export const DOMINIO = 'https://www.arigatours.com';
export const WHATSAPP = '817038606139';

/*
 * Etiqueta de Google Ads con Consent Mode, la misma de frontend/index.html.
 * Si alla cambia, hay que cambiarla aqui tambien. Cuenta cada clic a
 * wa.me de la pagina como conversion.
 */
export const ETIQUETA_GOOGLE_ADS = `
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied',
    region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB'],
    wait_for_update: 500
  });
  gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
  gtag('set', 'ads_data_redaction', true);
  (function () {
    var eleccion = null;
    try { eleccion = localStorage.getItem('arigatours_cookies'); } catch (e) {}
    if (eleccion !== 'aceptadas' && eleccion !== 'rechazadas') return;
    var valor = eleccion === 'aceptadas' ? 'granted' : 'denied';
    gtag('consent', 'update', { ad_storage: valor, ad_user_data: valor, ad_personalization: valor, analytics_storage: valor });
  })();
</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-18458984758"></script>
<script>
  gtag('js', new Date());
  gtag('config', 'AW-18458984758');
  document.addEventListener('click', function (evento) {
    var enlace = evento.target.closest && evento.target.closest('a[href*="wa.me"]');
    if (!enlace) return;
    gtag('event', 'conversion', { send_to: 'AW-18458984758/lXDcCNjToIsdELaC9-FE', value: 1.0, currency: 'JPY', transport_type: 'beacon' });
  });
</script>`;

const TEXTOS = {
  es: {
    locale: 'es_ES',
    tours: 'Tours', experiencias: 'Experiencias', blog: 'Blog',
    volver: 'Ver todos los artículos',
    ctaTitulo: '¿Quieres vivirlo con un guía local?',
    ctaTexto: 'Escríbenos por WhatsApp y armamos tu día en Japón.',
    ctaBoton: 'Escríbenos por WhatsApp',
    ctaMensaje: 'Hola, leí el artículo',
    noEncontradoTitulo: 'No encontramos este artículo',
    noEncontradoTexto: 'Puede que se haya movido o que ya no esté publicado.',
  },
  en: {
    locale: 'en_US',
    tours: 'Tours', experiencias: 'Experiences', blog: 'Blog',
    volver: 'See all articles',
    ctaTitulo: 'Want to experience it with a local guide?',
    ctaTexto: 'Message us on WhatsApp and we will plan your day in Japan.',
    ctaBoton: 'Message us on WhatsApp',
    ctaMensaje: 'Hi! I read the article',
    noEncontradoTitulo: 'We could not find this article',
    noEncontradoTexto: 'It may have moved or is no longer published.',
  },
  ja: {
    locale: 'ja_JP',
    tours: 'ツアー', experiencias: '体験', blog: 'ブログ',
    volver: '記事一覧を見る',
    ctaTitulo: '現地ガイドと一緒に体験しませんか？',
    ctaTexto: 'WhatsAppでご連絡いただければ、日本での一日をご提案します。',
    ctaBoton: 'WhatsAppで相談する',
    ctaMensaje: 'こんにちは。記事を読みました',
    noEncontradoTitulo: '記事が見つかりません',
    noEncontradoTexto: '移動したか、公開が終了した可能性があります。',
  },
};

/** Escapa texto para meterlo en HTML o en un atributo. */
export function escapar(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Convierte la ruta de imagen guardada en el panel en una direccion completa.
 * Se resuelve igual que la resuelve el navegador en /blogs, asi que funciona
 * con "/recursos/x.webp", con "../Recursos/x.webp" y con direcciones enteras.
 */
export function urlAbsoluta(ruta) {
  const valor = String(ruta || '').trim();
  if (!valor) return '';
  try {
    return new URL(valor, `${DOMINIO}/blogs`).href;
  } catch {
    return '';
  }
}

export function urlArticulo(id) {
  return `${DOMINIO}/blog/${encodeURIComponent(id)}`;
}

function textos(idioma) {
  return TEXTOS[idioma] || TEXTOS.es;
}

/** JSON-LD dentro de <script>: escapa "<" para que no pueda cerrar la etiqueta. */
function jsonLd(objeto) {
  return JSON.stringify(objeto).replace(/</g, '\\u003c');
}

const ESTILOS = `
:root{--rojo:#9b1515;--rosa:#eea3a3;--rosa-claro:#f8d7d7;--tinta:#2b1b1b;--texto:#4a2f2f;--suave:#6b4a4a;--borde:#eadede;--fondo-rosado:#fff6f6}
*{box-sizing:border-box}
body{margin:0;background:#fff;color:var(--texto);font-family:'Zen Kaku Gothic New','Hiragino Kaku Gothic ProN','Yu Gothic',Meiryo,system-ui,sans-serif;font-size:17px;line-height:1.85;-webkit-font-smoothing:antialiased}
a{color:var(--rojo)}
img{max-width:100%;height:auto;display:block}
.envoltura{width:min(760px,100% - 40px);margin-inline:auto}
header{border-bottom:1px solid var(--borde);background:#fff;position:sticky;top:0;z-index:5}
.barra{width:min(1120px,100% - 40px);margin-inline:auto;display:flex;align-items:center;justify-content:space-between;height:64px;gap:16px}
.logo{font-family:'Shippori Mincho B1','Hiragino Mincho ProN','Yu Mincho',Georgia,serif;font-size:22px;color:var(--rojo);text-decoration:none;display:flex;align-items:center;gap:10px}
.logo img{width:34px;height:34px}
nav{display:flex;gap:20px;font-size:15px}
nav a{color:var(--tinta);text-decoration:none}
nav a:hover{color:var(--rojo)}
article{padding:48px 0 24px}
.categoria{margin:0;font-size:13px;letter-spacing:.24em;text-transform:uppercase;color:var(--rojo)}
h1{font-family:'Shippori Mincho B1','Hiragino Mincho ProN','Yu Mincho',Georgia,serif;font-weight:600;color:var(--tinta);font-size:clamp(30px,5vw,44px);line-height:1.25;margin:12px 0 14px}
.datos{margin:0 0 28px;font-size:14px;color:var(--suave)}
.portada{border-radius:18px;overflow:hidden;margin:0 0 32px}
.portada img{width:100%;aspect-ratio:16/9;object-fit:cover}
.contenido h2,.contenido h3{font-family:'Shippori Mincho B1','Hiragino Mincho ProN','Yu Mincho',Georgia,serif;color:var(--tinta);line-height:1.35}
.contenido h2{font-size:28px;margin:40px 0 12px}
.contenido h3{font-size:22px;margin:32px 0 10px}
.contenido img{border-radius:12px;margin:24px 0}
.contenido iframe{max-width:100%;border:0;border-radius:12px}
.contenido blockquote{margin:24px 0;padding:4px 20px;border-left:3px solid var(--rosa);color:var(--suave)}
.cta{margin:48px 0 0;padding:32px;border-radius:22px;background:var(--fondo-rosado);border:1px solid var(--rosa-claro);text-align:center}
.cta h2{font-family:'Shippori Mincho B1','Hiragino Mincho ProN','Yu Mincho',Georgia,serif;color:var(--tinta);font-size:26px;line-height:1.3;margin:0 0 8px}
.cta p{margin:0 0 20px}
.boton{display:inline-block;background:var(--rojo);color:#fff;text-decoration:none;border-radius:999px;padding:14px 28px;font-weight:500}
.boton:hover{background:#8f1414}
.volver{display:inline-block;margin:32px 0 64px;font-size:15px}
footer{border-top:1px solid var(--borde);padding:28px 0 48px;font-size:14px;color:var(--suave);text-align:center}
@media (max-width:640px){nav{gap:14px;font-size:14px}.logo span{display:none}article{padding-top:32px}.cta{padding:24px}}
`;

function cabeceraYPie(t) {
  const cabecera = `
<header>
  <div class="barra">
    <a class="logo" href="/"><img src="/recursos/favicon.png" alt="" width="34" height="34"><span>ArigaTours</span></a>
    <nav>
      <a href="/tours">${escapar(t.tours)}</a>
      <a href="/experiencias">${escapar(t.experiencias)}</a>
      <a href="/blogs">${escapar(t.blog)}</a>
    </nav>
  </div>
</header>`;
  const pie = `
<footer>
  <div class="envoltura">© ArigaTours · <a href="/">arigatours.com</a> · <a href="https://www.instagram.com/arigatourss/">Instagram</a></div>
</footer>`;
  return { cabecera, pie };
}

export function documento({ idioma, titulo, descripcion, canonica, extraHead = '', cuerpo }) {
  return `<!DOCTYPE html>
<html lang="${escapar(idioma)}">
<head>
${ETIQUETA_GOOGLE_ADS}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#9B1515">
<title>${escapar(titulo)}</title>
<meta name="description" content="${escapar(descripcion)}">
${canonica ? `<link rel="canonical" href="${escapar(canonica)}">` : ''}
<link rel="icon" href="/recursos/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/recursos/icono-apple.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@500;600&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap" rel="stylesheet">
${extraHead}
<style>${ESTILOS}</style>
</head>
<body>
${cuerpo}
</body>
</html>`;
}

/**
 * Pagina completa de un articulo publicado.
 * @param {object} articulo fila de la tabla blogs (modeloBlog.CAMPOS)
 */
export function htmlArticulo(articulo) {
  const idioma = articulo.idioma || 'es';
  const t = textos(idioma);
  const url = urlArticulo(articulo.id);
  const imagen = urlAbsoluta(articulo.imagen);
  const descripcion = articulo.resumen || articulo.titulo;
  const titulo = `${articulo.titulo} | ArigaTours`;
  const publicado = articulo.creadoEn ? new Date(articulo.creadoEn).toISOString() : undefined;
  const modificado = articulo.actualizadoEn ? new Date(articulo.actualizadoEn).toISOString() : publicado;

  const datos = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: articulo.titulo,
    description: descripcion,
    inLanguage: idioma,
    mainEntityOfPage: url,
    url,
    ...(imagen && { image: [imagen] }),
    ...(publicado && { datePublished: publicado }),
    ...(modificado && { dateModified: modificado }),
    ...(articulo.categoria && { articleSection: articulo.categoria }),
    author: { '@type': 'Organization', name: articulo.autor || 'ArigaTours', url: DOMINIO },
    publisher: {
      '@type': 'TravelAgency',
      name: 'ArigaTours',
      url: DOMINIO,
      logo: { '@type': 'ImageObject', url: `${DOMINIO}/recursos/favicon.png` },
    },
  };

  const extraHead = `
<meta property="og:type" content="article">
<meta property="og:site_name" content="ArigaTours">
<meta property="og:locale" content="${t.locale}">
<meta property="og:title" content="${escapar(articulo.titulo)}">
<meta property="og:description" content="${escapar(descripcion)}">
<meta property="og:url" content="${escapar(url)}">
${imagen ? `<meta property="og:image" content="${escapar(imagen)}">` : ''}
<meta name="twitter:card" content="${imagen ? 'summary_large_image' : 'summary'}">
<script type="application/ld+json">${jsonLd(datos)}</script>`;

  const mensaje = `${t.ctaMensaje}: ${articulo.titulo}`;
  const { cabecera, pie } = cabeceraYPie(t);

  /*
   * El contenido es el HTML que escribe el equipo desde el panel, el mismo
   * que la app pinta con dangerouslySetInnerHTML. Por eso va tal cual.
   */
  const cuerpo = `${cabecera}
<main class="envoltura">
  <article>
    ${articulo.categoria ? `<p class="categoria">${escapar(articulo.categoria)}</p>` : ''}
    <h1>${escapar(articulo.titulo)}</h1>
    <p class="datos">${escapar([articulo.fecha, articulo.autor].filter(Boolean).join(' · '))}</p>
    ${imagen ? `<figure class="portada"><img src="${escapar(imagen)}" alt="${escapar(articulo.titulo)}" width="1200" height="675"></figure>` : ''}
    <div class="contenido">${articulo.contenido || ''}</div>
    <section class="cta">
      <h2>${escapar(t.ctaTitulo)}</h2>
      <p>${escapar(t.ctaTexto)}</p>
      <a class="boton" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}">${escapar(t.ctaBoton)}</a>
    </section>
  </article>
  <a class="volver" href="/blogs">← ${escapar(t.volver)}</a>
</main>
${pie}`;

  return documento({ idioma, titulo, descripcion, canonica: url, extraHead, cuerpo });
}

/** Pagina 404 para un articulo que no existe o no esta publicado. */
export function htmlNoEncontrado(idioma = 'es') {
  const t = textos(idioma);
  const { cabecera, pie } = cabeceraYPie(t);
  const cuerpo = `${cabecera}
<main class="envoltura">
  <article>
    <h1>${escapar(t.noEncontradoTitulo)}</h1>
    <p>${escapar(t.noEncontradoTexto)}</p>
  </article>
  <a class="volver" href="/blogs">← ${escapar(t.volver)}</a>
</main>
${pie}`;
  return documento({
    idioma,
    titulo: `${t.noEncontradoTitulo} | ArigaTours`,
    descripcion: t.noEncontradoTexto,
    extraHead: '<meta name="robots" content="noindex">',
    cuerpo,
  });
}

/** sitemap.xml con todos los articulos publicados. */
export function xmlSitemapBlog(articulos) {
  const urls = articulos.map((articulo) => {
    const fecha = articulo.actualizadoEn || articulo.creadoEn;
    const lastmod = fecha ? `<lastmod>${new Date(fecha).toISOString().slice(0, 10)}</lastmod>` : '';
    return `  <url><loc>${escapar(urlArticulo(articulo.id))}</loc>${lastmod}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}

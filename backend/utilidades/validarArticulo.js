/**
 * Validacion de los articulos que llegan por pull request (contenido/blog/).
 *
 * El contenido de un articulo se pinta tal cual en la web (la app usa
 * dangerouslySetInnerHTML y la pagina /blog/<id> lo inserta sin escapar).
 * Por eso aqui no se "limpia" nada: si el HTML trae algo fuera de la lista
 * permitida, el articulo se rechaza con un mensaje claro y el pull request
 * no pasa. Asi un articulo solo puede traer texto, nunca scripts, estilos
 * ni cambios de diseno.
 */

export const IDIOMAS = ['es', 'en', 'ja'];

const CAMPOS_OBLIGATORIOS = ['titulo', 'resumen', 'contenido', 'categoria', 'fecha', 'autor', 'imagen'];
const CAMPOS_PERMITIDOS = new Set(['idioma', ...CAMPOS_OBLIGATORIOS]);

const LIMITES = { titulo: 300, autor: 160, categoria: 120, fecha: 60, resumen: 400, contenido: 60000 };

/** Etiquetas permitidas y, para cada una, sus atributos permitidos. */
const ETIQUETAS = {
  p: [], br: [], h2: [], h3: [], strong: [], b: [], em: [], i: [],
  ul: [], ol: [], li: [], blockquote: [], figure: [], figcaption: [],
  a: ['href', 'target', 'rel'],
  img: ['src', 'alt', 'width', 'height', 'loading'],
  iframe: ['src', 'width', 'height', 'title', 'allow', 'allowfullscreen', 'loading', 'referrerpolicy'],
};

const VACIAS = new Set(['br', 'img']);

/** Solo videos de YouTube en los iframes. */
const IFRAME_PERMITIDO = /^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com)\/embed\/[\w-]+(\?[\w=&;%-]*)?$/;

/** Imagenes: del propio sitio (/blog-imagenes/..., /recursos/...) o de Vercel Blob. */
const IMAGEN_PERMITIDA = /^(\/(blog-imagenes|recursos)\/[\w./-]+\.(webp|jpe?g|png|avif)|https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\/[\w./-]+)$/i;

/** Enlaces: http(s), rutas del sitio, anclas, correo, telefono o WhatsApp. */
const ENLACE_PERMITIDO = /^(https?:\/\/[^\s"'<>]+|\/[^\s"'<>]*|#[\w-]*|mailto:[^\s"'<>]+|tel:[+\d\s-]+)$/i;

const ATRIBUTO = /([^\s=]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'>]+))?/g;

function quitarComillas(valor = '') {
  return valor.replace(/^["']|["']$/g, '');
}

/** Errores del HTML del contenido (lista vacia si esta bien). */
export function erroresHtml(html) {
  const errores = [];
  const abiertas = [];

  if (/<!--|<!\[CDATA\[|<\?/.test(html)) errores.push('No se permiten comentarios HTML ni instrucciones (<!--, <?).');

  const etiqueta = /<\s*(\/?)\s*([a-zA-Z][\w-]*)([^>]*)>/g;
  let coincidencia;

  while ((coincidencia = etiqueta.exec(html))) {
    const [, cierre, nombreOriginal, resto] = coincidencia;
    const nombre = nombreOriginal.toLowerCase();

    if (!(nombre in ETIQUETAS)) {
      errores.push(`Etiqueta no permitida: <${nombre}>. Permitidas: ${Object.keys(ETIQUETAS).join(', ')}.`);
      continue;
    }

    if (cierre) {
      const ultima = abiertas.pop();
      if (ultima !== nombre) errores.push(`Cierre </${nombre}> sin su apertura (se esperaba </${ultima || '—'}>).`);
      continue;
    }

    const atributos = resto.replace(/\/\s*$/, '');
    let atributo;
    ATRIBUTO.lastIndex = 0;
    while ((atributo = ATRIBUTO.exec(atributos))) {
      const clave = atributo[1].toLowerCase();
      const valor = quitarComillas(atributo[2]);

      if (!ETIQUETAS[nombre].includes(clave)) {
        errores.push(`Atributo no permitido en <${nombre}>: ${clave}.`);
      } else if (nombre === 'a' && clave === 'href' && !ENLACE_PERMITIDO.test(valor)) {
        errores.push(`Enlace no permitido: ${valor}`);
      } else if (nombre === 'img' && clave === 'src' && !IMAGEN_PERMITIDA.test(valor)) {
        errores.push(`Imagen no permitida: ${valor} (usa /blog-imagenes/<archivo>.webp o una URL de Vercel Blob).`);
      } else if (nombre === 'iframe' && clave === 'src' && !IFRAME_PERMITIDO.test(valor)) {
        errores.push(`Solo se permiten videos de YouTube en <iframe>: ${valor}`);
      }
    }

    if (!VACIAS.has(nombre) && !/\/\s*$/.test(resto)) abiertas.push(nombre);
  }

  if (abiertas.length) errores.push(`Etiquetas sin cerrar: ${abiertas.map((n) => `<${n}>`).join(', ')}.`);

  // Un "<" suelto que no forme una etiqueta valida suele ser HTML roto.
  const sinEtiquetas = html.replace(etiqueta, '');
  if (/<[^\s]/.test(sinEtiquetas)) errores.push('Hay un "<" que no forma una etiqueta valida; escribe &lt; si es texto.');

  return errores;
}

/**
 * Valida un articulo leido de contenido/blog/<id>.json.
 * @returns {{ articulo: object|null, errores: string[] }}
 */
export function validarArticulo(id, datos) {
  const errores = [];

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || id.length > 120) {
    errores.push('El nombre del archivo debe ser el id: minusculas, numeros y guiones (ej. sakura-kioto-2027.json).');
  }

  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
    return { articulo: null, errores: [...errores, 'El archivo debe ser un objeto JSON.'] };
  }

  for (const clave of Object.keys(datos)) {
    if (!CAMPOS_PERMITIDOS.has(clave)) errores.push(`Campo desconocido: "${clave}".`);
  }

  for (const campo of CAMPOS_OBLIGATORIOS) {
    if (typeof datos[campo] !== 'string' || !datos[campo].trim()) errores.push(`Falta el campo "${campo}" (texto).`);
  }

  for (const [campo, maximo] of Object.entries(LIMITES)) {
    if (typeof datos[campo] === 'string' && datos[campo].length > maximo) {
      errores.push(`"${campo}" pasa de ${maximo} caracteres.`);
    }
  }

  const idioma = datos.idioma ?? 'es';
  if (!IDIOMAS.includes(idioma)) errores.push(`"idioma" debe ser uno de: ${IDIOMAS.join(', ')}.`);

  if (typeof datos.imagen === 'string' && datos.imagen && !IMAGEN_PERMITIDA.test(datos.imagen.trim())) {
    errores.push('"imagen" debe ser /blog-imagenes/<archivo>.webp (en frontend/public/blog-imagenes/) o una URL de Vercel Blob.');
  }

  // El texto plano no puede llevar HTML.
  for (const campo of ['titulo', 'resumen', 'categoria', 'autor', 'fecha']) {
    if (typeof datos[campo] === 'string' && /[<>]/.test(datos[campo])) errores.push(`"${campo}" es texto plano: sin < ni >.`);
  }

  if (typeof datos.contenido === 'string') errores.push(...erroresHtml(datos.contenido));

  if (errores.length) return { articulo: null, errores };

  return {
    errores,
    articulo: {
      id,
      idioma,
      categoria: datos.categoria.trim(),
      titulo: datos.titulo.trim(),
      autor: datos.autor.trim(),
      fecha: datos.fecha.trim(),
      imagen: datos.imagen.trim(),
      resumen: datos.resumen.trim(),
      contenido: datos.contenido.trim(),
    },
  };
}

/**
 * Validacion de los servicios (tours y experiencias) que llegan por pull
 * request: contenido/servicios/<id>.json
 *
 * Igual que con los articulos del blog, aqui no se "limpia" nada: si algo
 * esta mal, el servicio se rechaza con un mensaje claro y el pull request no
 * pasa. La descripcion admite el mismo HTML que el blog (la ficha del tour lo
 * pinta tal cual), y el precio no se escribe en el archivo: siempre sale
 * "a consultar", porque la agencia da el precio por WhatsApp.
 */

import { erroresHtml } from './validarArticulo.js';

export const IDIOMAS_SERVICIO = ['es', 'en', 'ja'];

export const NOMBRES_CIUDAD = {
  tokio: { es: 'Tokio', en: 'Tokyo', ja: '東京' },
  kioto: { es: 'Kioto', en: 'Kyoto', ja: '京都' },
  osaka: { es: 'Osaka', en: 'Osaka', ja: '大阪' },
  kobe: { es: 'Kobe', en: 'Kobe', ja: '神戸' },
  nara: { es: 'Nara', en: 'Nara', ja: '奈良' },
  himeji: { es: 'Himeji', en: 'Himeji', ja: '姫路' },
  fuji: { es: 'Monte Fuji', en: 'Mount Fuji', ja: '富士山' },
  kawazu: { es: 'Kawazu (Izu)', en: 'Kawazu (Izu)', ja: '河津（伊豆）' },
};

/** La categoria se guarda en "tematica", que ya sirve de filtro en la web. */
export const CATEGORIAS = {
  sakura: { es: 'Temporada de sakura', en: 'Cherry blossom season', ja: '桜シーズン' },
  cultura: { es: 'Cultura y tradiciones', en: 'Culture & traditions', ja: '文化と伝統' },
  gastronomia: { es: 'Gastronomía', en: 'Food & drink', ja: 'グルメ' },
  naturaleza: { es: 'Naturaleza', en: 'Nature', ja: '自然' },
};

export const PRECIO_A_CONSULTAR = { es: 'Precio a consultar', en: 'Price on request', ja: '料金はお問い合わせください' };

const TIPOS = new Set(['experiencia', 'privado']);
const CAMPOS = new Set(['tipo', 'ciudad', 'categoria', 'duracion', 'orden', 'imagen', 'galeria', ...IDIOMAS_SERVICIO]);
const CAMPOS_IDIOMA = new Set(['titulo', 'descripcion', 'puntoEncuentro', 'incluye', 'noIncluye']);

const ID_VALIDO = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Fotos: del propio sitio (/servicios-imagenes/...) o de Vercel Blob. */
const IMAGEN_PERMITIDA = /^(\/servicios-imagenes\/[\w.-]+\.(webp|jpe?g|png|avif)|https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\/[\w./-]+)$/i;

/** Un precio escrito a mano en cualquier texto: "¥25.000", "25,000円", "$120"... */
const PARECE_PRECIO = /[¥$€£]\s?\d|\d[\d.,]*\s?(円|yen|JPY|USD|EUR)\b/i;

const esTexto = (valor) => typeof valor === 'string';
const esListaDeTextos = (valor) => Array.isArray(valor) && valor.every(esTexto);

/**
 * Comprueba un servicio. Devuelve { servicio, errores }: el servicio ya con
 * la forma que espera modeloTour.crear(), o la lista de problemas.
 */
export function validarServicio(id, datos) {
  const errores = [];

  if (!ID_VALIDO.test(id) || id.length > 80) {
    errores.push(`Nombre de archivo no valido: "${id}". Solo minusculas, numeros y guiones (ej. exp-sakura-yoshino).`);
  }

  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
    return { servicio: null, errores: [...errores, 'El archivo debe ser un objeto JSON.'] };
  }

  for (const clave of Object.keys(datos)) {
    if (!CAMPOS.has(clave)) errores.push(`Campo no permitido: "${clave}".`);
  }

  if (!TIPOS.has(datos.tipo)) errores.push(`"tipo" debe ser ${[...TIPOS].join(' o ')}.`);
  if (!NOMBRES_CIUDAD[datos.ciudad]) errores.push(`"ciudad" debe ser una de: ${Object.keys(NOMBRES_CIUDAD).join(', ')}.`);
  if (!CATEGORIAS[datos.categoria]) errores.push(`"categoria" debe ser una de: ${Object.keys(CATEGORIAS).join(', ')}.`);
  if (!esTexto(datos.duracion) || datos.duracion.length > 60) errores.push('"duracion" es obligatoria (texto en espanol, ej. "3 horas").');
  if (datos.orden !== undefined && !Number.isInteger(datos.orden)) errores.push('"orden" debe ser un numero entero.');

  const galeria = datos.galeria ?? [];
  if (!esTexto(datos.imagen) || !IMAGEN_PERMITIDA.test(datos.imagen)) {
    errores.push('"imagen" debe ser /servicios-imagenes/<archivo> o una foto de Vercel Blob.');
  }
  if (!esListaDeTextos(galeria) || galeria.some((foto) => !IMAGEN_PERMITIDA.test(foto))) {
    errores.push('"galeria" debe ser una lista de fotos con la misma regla que "imagen".');
  }

  const traducciones = {};

  for (const idioma of IDIOMAS_SERVICIO) {
    const textos = datos[idioma];
    if (!textos || typeof textos !== 'object') {
      errores.push(`Falta el bloque "${idioma}".`);
      continue;
    }

    for (const clave of Object.keys(textos)) {
      if (!CAMPOS_IDIOMA.has(clave)) errores.push(`${idioma}: campo no permitido "${clave}".`);
    }

    if (!esTexto(textos.titulo) || !textos.titulo.trim() || textos.titulo.length > 160) {
      errores.push(`${idioma}: "titulo" es obligatorio (hasta 160 caracteres).`);
    }
    if (!esTexto(textos.descripcion) || !textos.descripcion.trim() || textos.descripcion.length > 8000) {
      errores.push(`${idioma}: "descripcion" es obligatoria (hasta 8000 caracteres).`);
    } else {
      for (const error of erroresHtml(textos.descripcion)) errores.push(`${idioma}: ${error}`);
    }
    if (textos.puntoEncuentro !== undefined && (!esTexto(textos.puntoEncuentro) || textos.puntoEncuentro.length > 300)) {
      errores.push(`${idioma}: "puntoEncuentro" debe ser texto (hasta 300 caracteres).`);
    }
    for (const lista of ['incluye', 'noIncluye']) {
      if (textos[lista] !== undefined && !esListaDeTextos(textos[lista])) {
        errores.push(`${idioma}: "${lista}" debe ser una lista de textos.`);
      }
    }

    const todo = [textos.titulo, textos.descripcion, textos.puntoEncuentro, ...(textos.incluye || []), ...(textos.noIncluye || [])]
      .filter(esTexto)
      .join(' ');
    if (PARECE_PRECIO.test(todo)) {
      errores.push(`${idioma}: hay un precio escrito. Los precios no se publican: la web dice "a consultar".`);
    }

    traducciones[idioma] = {
      titulo: textos.titulo,
      descripcion: textos.descripcion,
      ciudad: NOMBRES_CIUDAD[datos.ciudad]?.[idioma] || '',
      tematica: CATEGORIAS[datos.categoria]?.[idioma] || '',
      precio: PRECIO_A_CONSULTAR[idioma],
      puntoEncuentro: textos.puntoEncuentro || '',
      incluye: textos.incluye || [],
      noIncluye: textos.noIncluye || [],
    };
  }

  if (errores.length) return { servicio: null, errores };

  return {
    errores,
    servicio: {
      id,
      ciudadClave: datos.ciudad,
      tipo: datos.tipo,
      imagen: datos.imagen,
      galeria: galeria.length ? galeria : [datos.imagen],
      duracion: datos.duracion,
      fechasDisponibles: [],
      orden: datos.orden ?? 900,
      activo: true,
      traducciones,
    },
  };
}
